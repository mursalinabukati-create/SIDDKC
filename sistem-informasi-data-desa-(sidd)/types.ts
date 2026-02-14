
export interface VillageData {
  namaDesa: string;
  jumlahPenduduk: number;
  jumlahRumahTangga: number;
  jumlahRemajaPutri: number;
  jumlahAnak017: number;
  jumlahLembagaPaud: number;
  jumlahGuruPaud: number;
  jumlahPemanfaatanPekarangan: number;
  timestamp?: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
}

export interface AnalysisResult {
  summary: string;
  recommendations: string[];
  healthScore: number;
}
