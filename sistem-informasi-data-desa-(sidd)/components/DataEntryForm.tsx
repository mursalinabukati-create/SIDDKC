
import React, { useState } from 'react';
import { Save, AlertCircle, CheckCircle2, Loader2, Info, Users, Home, GraduationCap, UtensilsCrossed, Calendar } from 'lucide-react';
import { VillageData } from '../types';
import { saveVillageData } from '../services/googleSheetsService';
import { analyzeVillageData } from '../services/geminiService';

interface DataEntryFormProps {
  onSuccess: () => void;
}

const DataEntryForm: React.FC<DataEntryFormProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState<VillageData>({
    namaDesa: '',
    jumlahPenduduk: 0,
    jumlahRumahTangga: 0,
    jumlahRemajaPutri: 0,
    jumlahAnak017: 0,
    jumlahLembagaPaud: 0,
    jumlahGuruPaud: 0,
    jumlahPemanfaatanPekarangan: 0
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Math.max(0, parseInt(value) || 0) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const success = await saveVillageData(formData);
      if (success) {
        setIsSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        throw new Error('Gagal menyimpan data ke spreadsheet.');
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan data.');
      setIsLoading(false);
    }
  };

  const InputField = ({ label, name, type = "number", icon: Icon, placeholder = "" }: any) => (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
        <Icon size={16} className="text-emerald-600" />
        {label}
      </label>
      <div className="relative group">
        <input
          name={name}
          type={type}
          required
          min={type === "number" ? 0 : undefined}
          value={(formData as any)[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className="block w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none shadow-sm"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Input Data Desa</h2>
          <p className="text-slate-500 mt-1">Lengkapi data berikut untuk laporan bulanan pembangunan desa.</p>
        </div>
        <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg border border-emerald-100 flex items-center gap-2 text-sm font-medium">
          <Calendar size={18} />
          Periode: {new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())}
        </div>
      </div>

      {isSuccess ? (
        <div className="bg-white p-12 rounded-3xl shadow-xl border border-slate-100 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full">
            <CheckCircle2 size={40} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">Data Berhasil Disimpan!</h3>
          <p className="text-slate-500 max-w-sm mx-auto">
            Terima kasih. Data desa Anda telah berhasil dicatat dalam basis data sistem informasi.
          </p>
          <div className="pt-4">
            <Loader2 className="animate-spin mx-auto text-emerald-500" />
            <p className="text-xs text-slate-400 mt-2">Mengalihkan ke dashboard...</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-8">
            {error && (
              <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3">
                <AlertCircle size={20} />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Primary Data */}
              <div className="space-y-6">
                <div className="pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Info size={18} className="text-emerald-500" />
                    Identitas & Demografi
                  </h3>
                </div>
                
                <InputField 
                  label="Nama Desa" 
                  name="namaDesa" 
                  type="text" 
                  icon={Home} 
                  placeholder="Contoh: Desa Suka Maju"
                />
                
                <InputField 
                  label="Jumlah Penduduk (Jiwa)" 
                  name="jumlahPenduduk" 
                  icon={Users} 
                />

                <InputField 
                  label="Jumlah Rumah Tangga (KK)" 
                  name="jumlahRumahTangga" 
                  icon={Home} 
                />
                
                <InputField 
                  label="Jumlah Remaja Putri (Jiwa)" 
                  name="jumlahRemajaPutri" 
                  icon={Users} 
                />
              </div>

              {/* Development Data */}
              <div className="space-y-6">
                <div className="pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <GraduationCap size={18} className="text-emerald-500" />
                    Pendidikan & Pangan
                  </h3>
                </div>

                <InputField 
                  label="Jumlah Anak 0-17 Tahun (Jiwa)" 
                  name="jumlahAnak017" 
                  icon={Users} 
                />

                <InputField 
                  label="Jumlah Lembaga PAUD" 
                  name="jumlahLembagaPaud" 
                  icon={GraduationCap} 
                />

                <InputField 
                  label="Jumlah Guru PAUD" 
                  name="jumlahGuruPaud" 
                  icon={GraduationCap} 
                />

                <InputField 
                  label="Pemanfaatan Pekarangan (Nutrition)" 
                  name="jumlahPemanfaatanPekarangan" 
                  icon={UtensilsCrossed} 
                />
              </div>
            </div>
          </div>

          <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => onSuccess()}
              className="px-6 py-3 text-slate-500 font-bold hover:text-slate-700 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>Simpan Laporan</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default DataEntryForm;
