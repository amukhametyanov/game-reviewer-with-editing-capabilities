
export enum Language {
  RU = 'ru',
  EN = 'en',
}

export interface Source {
  uri: string;
  title: string;
}

export interface ScriptData {
  script: string;
  sources: Source[];
}
