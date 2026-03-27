export interface TelemetryData {
  timestamp: number;
  cpu: number;
  memory: number;
  network: number;
  silica_temp: number;
  borophene_stability: number;
}

export interface ArchiveFile {
  id: string;
  name: string;
  size: string;
  type: 'data' | 'image' | 'log';
  lastModified: string;
  encrypted: boolean;
}

export interface MissionState {
  daemonStatus: 'ACTIVE' | 'IDLE' | 'ERROR';
  archiveSize: string;
  uptime: string;
  truthToken: string | null;
}
