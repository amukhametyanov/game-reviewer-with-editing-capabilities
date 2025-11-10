
import React, { useState, useCallback } from 'react';
import { Language, ScriptData } from './types';
import { generateScript, editScript } from './services/geminiService';
import Header from './components/Header';
import LanguageSelector from './components/LanguageSelector';
import Spinner from './components/Spinner';

// Using an external library for markdown rendering for better security and features
// Let's assume a simple one is available via a script tag or we can implement a basic one.
// For this example, we'll manually replace some markdown for demonstration.
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
    const formattedText = text
        .split('\n')
        .map(line => {
            if (line.startsWith('- ')) {
                return `<li>${line.substring(2)}</li>`;
            }
            if (line.startsWith('**') && line.endsWith('**')) {
                return `<strong>${line.substring(2, line.length - 2)}</strong>`;
            }
            return `<p>${line}</p>`;
        })
        .join('')
        .replace(/<li>/g, '<ul class="list-disc list-inside ml-4"><li>')
        .replace(/<\/li>(?!<li>)/g, '</li></ul>');


    return <div className="prose prose-invert text-slate-300" dangerouslySetInnerHTML={{ __html: formattedText }} />;
};


const App: React.FC = () => {
  const [gameName, setGameName] = useState<string>('');
  const [language, setLanguage] = useState<Language>(Language.RU);
  const [scriptData, setScriptData] = useState<ScriptData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState<string>('');

  const handleGenerate = useCallback(async () => {
    if (!gameName.trim()) {
      setError('Please enter a game name.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setScriptData(null);
    try {
      const data = await generateScript(gameName, language);
      setScriptData(data);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [gameName, language]);

  const handleEdit = useCallback(async () => {
    if (!scriptData || !editPrompt.trim()) {
      setError('Cannot edit script without an instruction.');
      return;
    }
    setIsEditing(true);
    setError(null);
    try {
      const newScript = await editScript(scriptData.script, editPrompt, language);
      setScriptData({ ...scriptData, script: newScript });
      setEditPrompt('');
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred during editing.');
    } finally {
      setIsEditing(false);
    }
  }, [scriptData, editPrompt, language]);

  const isButtonDisabled = isLoading || isEditing;

  return (
    <div className="min-h-screen bg-slate-900 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-4xl">
        {/* Input Section */}
        <div className="bg-slate-800/50 rounded-lg p-6 shadow-lg border border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col space-y-2">
              <label htmlFor="gameName" className="font-medium text-slate-300">Game Name</label>
              <input
                id="gameName"
                type="text"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="e.g., Baldur's Gate 3"
                disabled={isButtonDisabled}
                className="bg-slate-700 border border-slate-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none transition text-white placeholder-slate-400"
              />
            </div>
            <div className="flex flex-col space-y-2">
              <label className="font-medium text-slate-300">Script Language</label>
              <LanguageSelector
                selectedLanguage={language}
                onLanguageChange={setLanguage}
                disabled={isButtonDisabled}
              />
            </div>
          </div>
          <button
            onClick={handleGenerate}
            disabled={isButtonDisabled || !gameName.trim()}
            className="mt-6 w-full flex items-center justify-center bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            {isLoading ? <><Spinner className="w-5 h-5 mr-2" /> Generating...</> : '✨ Generate Script'}
          </button>
        </div>

        {error && (
            <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        {isLoading && (
            <div className="mt-6 text-center text-slate-400 flex flex-col items-center">
                <Spinner className="w-10 h-10 mb-4 text-purple-400" />
                <p className="text-lg">AI is researching and writing your script...</p>
                <p className="text-sm">This may take a moment.</p>
            </div>
        )}

        {scriptData && (
          <div className="mt-8 space-y-8">
            {/* Script Display */}
            <div className="bg-slate-800/50 rounded-lg p-6 shadow-lg border border-slate-700">
              <h2 className="text-2xl font-bold mb-4 text-purple-400">Generated Script</h2>
              <div className="bg-slate-900 p-4 rounded-md max-h-[50vh] overflow-y-auto">
                <SimpleMarkdown text={scriptData.script} />
              </div>
            </div>

            {/* AI Editor */}
            <div className="bg-slate-800/50 rounded-lg p-6 shadow-lg border border-slate-700">
                <h2 className="text-2xl font-bold mb-4 text-cyan-400">Edit with AI</h2>
                <textarea
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g., Make it funnier, shorten the plot section, add a pun about the main character..."
                    disabled={isButtonDisabled}
                    rows={3}
                    className="w-full bg-slate-700 border border-slate-600 rounded-md p-3 focus:ring-2 focus:ring-cyan-500 focus:outline-none transition text-white placeholder-slate-400"
                />
                <button
                    onClick={handleEdit}
                    disabled={isButtonDisabled || !editPrompt.trim()}
                    className="mt-4 w-full flex items-center justify-center bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-cyan-700 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed shadow-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                >
                    {isEditing ? <><Spinner className="w-5 h-5 mr-2" /> Applying Edits...</> : '🤖 Apply AI Edit'}
                </button>
            </div>


            {/* Sources */}
            {scriptData.sources.length > 0 && (
              <div className="bg-slate-800/50 rounded-lg p-6 shadow-lg border border-slate-700">
                <h3 className="text-xl font-bold mb-4 text-slate-300">Sources</h3>
                <ul className="space-y-2 list-disc list-inside">
                  {scriptData.sources.map((source, index) => (
                    <li key={index} className="truncate">
                      <a
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
                      >
                        {source.title || source.uri}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
