import React from 'react';
import { useData } from '../../context/DataContext';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
   const { pets, requests } = useData();

   // Calculate Stats
   const activePets = pets.filter(p => p.status === 'Disponible').length;
   const pendingRequests = requests.filter(r => r.status === 'Enviada' || r.status === 'En Revisión').length;
   const adoptedCount = pets.filter(p => p.status === 'Adoptado').length;
   const recentRequests = requests.slice(0, 5);

   const getStatusColor = (status: string) => {
      switch (status) {
         case 'Enviada': return 'bg-amber-100 text-amber-700';
         case 'En Revisión': return 'bg-blue-100 text-blue-700';
         case 'Aprobado': return 'bg-adoptly-neon/20 text-adoptly-dark';
         case 'Rechazado': return 'bg-red-100 text-red-700';
         default: return 'bg-gray-100';
      }
   };

   return (
      <div className="space-y-8 animate-fade-in">
         <div className="flex justify-between items-center">
            <div>
               <h1 className="text-3xl font-extrabold text-adoptly-dark tracking-tight">Resumen</h1>
               <p className="text-adoptly-muted font-medium mt-1">Bienvenido de nuevo, Refugio Happy Paws</p>
            </div>

         </div>

         {/* Stats Cards */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
               { label: 'Mascotas Activas', val: activePets, icon: 'pets', color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-600' },
               { label: 'Solicitudes Pendientes', val: pendingRequests, icon: 'assignment_late', color: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-600' },
               { label: 'Adoptados Total', val: adoptedCount, icon: 'home_health', color: 'bg-adoptly-light', bg: 'bg-adoptly-light/20', text: 'text-adoptly-dark' },
            ].map((stat, i) => (
               <div key={i} className="bg-white p-6 rounded-3xl shadow-soft border border-adoptly-muted/10 flex items-center gap-5 hover:translate-y-[-2px] transition-transform duration-300">
                  <div className={`p-4 rounded-2xl ${stat.bg} ${stat.text}`}>
                     <span className="material-symbols-rounded text-3xl">{stat.icon}</span>
                  </div>
                  <div>
                     <p className="text-sm font-bold text-adoptly-muted">{stat.label}</p>
                     <p className="text-3xl font-extrabold text-adoptly-dark">{stat.val}</p>
                  </div>
               </div>
            ))}
         </div>

         {/* Recent Activity Table */}
         <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 overflow-hidden">
            <div className="px-8 py-6 border-b border-adoptly-bg flex justify-between items-center bg-adoptly-bg/30">
               <h3 className="font-bold text-lg text-adoptly-dark">Solicitudes Recientes</h3>
               <Link to="/shelter-requests" className="text-sm text-adoptly-muted font-bold hover:text-adoptly-neon transition-colors">Ver Todo →</Link>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-adoptly-bg text-adoptly-muted text-xs font-bold uppercase tracking-wider">
                     <tr>
                        <th className="px-8 py-4">Solicitante</th>
                        <th className="px-8 py-4">Interés en</th>
                        <th className="px-8 py-4">Fecha</th>
                        <th className="px-8 py-4">Estado</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-adoptly-bg">
                     {recentRequests.map((req, i) => (
                        <tr key={i} className="hover:bg-adoptly-bg/50 transition-colors">
                           <td className="px-8 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-adoptly-muted/20 flex items-center justify-center text-xs font-bold text-adoptly-dark">
                                    {req.applicantName.charAt(0)}
                                 </div>
                                 <span className="font-bold text-adoptly-dark">{req.applicantName}</span>
                              </div>
                           </td>
                           <td className="px-8 py-4 text-adoptly-muted font-medium">{req.petName}</td>
                           <td className="px-8 py-4 text-sm text-adoptly-muted font-medium">{req.date}</td>
                           <td className="px-8 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(req.status)}`}>
                                 {req.status}
                              </span>
                           </td>
                        </tr>
                     ))}
                     {recentRequests.length === 0 && (
                        <tr><td colSpan={5} className="text-center py-6 text-adoptly-muted">No hay actividad reciente.</td></tr>
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
   );
};

export default Dashboard;