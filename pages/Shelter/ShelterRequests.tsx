import React from 'react';
import { useData } from '../../context/DataContext';

const ShelterRequests: React.FC = () => {
   const { requests, updateRequestStatus } = useData();
   const [selectedRequest, setSelectedRequest] = React.useState<any>(null);

   return (
      <div className="space-y-8 animate-fade-in relative">
         <h1 className="text-3xl font-extrabold text-adoptly-dark">Solicitudes de Adopción</h1>

         <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {['Enviada', 'En Revisión', 'Entrevista', 'Aprobado', 'Rechazado'].map((s, i) => (
               <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-adoptly-muted/10 text-center">
                  <p className="text-adoptly-muted text-xs font-bold uppercase">{s}</p>
                  <p className="text-2xl font-extrabold text-adoptly-dark">
                     {requests.filter(r => r.status === s).length}
                  </p>
               </div>
            ))}
         </div>

         <div className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 overflow-hidden">

            {/* Desktop / Tablet Table View */}
            <div className="hidden md:block overflow-x-auto">
               <table className="w-full text-left min-w-[700px]">
                  <thead className="bg-adoptly-bg text-adoptly-muted font-bold text-xs uppercase">
                     <tr>
                        <th className="px-6 py-4">Solicitante</th>
                        <th className="px-6 py-4">Mascota</th>
                        <th className="px-6 py-4">Fecha</th>
                        <th className="px-6 py-4">Estado</th>
                        <th className="px-6 py-4">Detalles</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-adoptly-bg">
                     {requests.length > 0 ? requests.map(req => (
                        <tr key={req.id} className="hover:bg-adoptly-bg/50 transition-colors">
                           <td className="px-6 py-4 font-bold text-adoptly-dark">
                              {req.applicantName}
                              <div className="text-xs text-adoptly-muted font-normal">{req.homeType}</div>
                           </td>
                           <td className="px-6 py-4 text-adoptly-dark font-medium">{req.petName}</td>
                           <td className="px-6 py-4 text-sm text-adoptly-muted font-medium">{req.date}</td>
                           <td className="px-6 py-4">
                              <select
                                 value={req.status}
                                 onChange={(e) => updateRequestStatus(req.id, e.target.value)}
                                 className={`text-xs font-bold px-3 py-1.5 rounded-lg border-none focus:ring-2 focus:ring-adoptly-neon/50 cursor-pointer outline-none ${req.status === 'Aprobado' ? 'bg-adoptly-neon/20 text-adoptly-dark' :
                                    req.status === 'Rechazado' ? 'bg-red-100 text-red-600' :
                                       'bg-amber-100 text-amber-800'
                                    }`}
                              >
                                 <option value="Enviada">Enviada</option>
                                 <option value="En Revisión">En Revisión</option>
                                 <option value="Entrevista">Entrevista</option>
                                 <option value="Aprobado">Aprobado</option>
                                 <option value="Rechazado">Rechazado</option>
                              </select>
                           </td>
                           <td className="px-6 py-4">
                              <button onClick={() => setSelectedRequest(req)} className="text-blue-600 hover:text-blue-800 font-bold text-sm bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100 transition-colors">Ver Completo</button>
                           </td>
                        </tr>
                     )) : (
                        <tr><td colSpan={5} className="text-center py-8 text-adoptly-muted">No hay solicitudes pendientes.</td></tr>
                     )}
                  </tbody>
               </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-adoptly-bg">
               {requests.length > 0 ? requests.map(req => (
                  <div key={req.id} className="p-5 flex flex-col gap-4 hover:bg-adoptly-bg/30 transition-colors">
                     <div className="flex justify-between items-start">
                        <div>
                           <p className="font-bold text-adoptly-dark text-lg leading-tight">{req.applicantName}</p>
                           <p className="text-xs text-adoptly-muted mt-0.5">{req.homeType}</p>
                        </div>
                        <span className="text-[10px] font-bold bg-adoptly-bg text-adoptly-muted px-2.5 py-1 rounded-md shadow-sm border border-adoptly-muted/10">{req.date}</span>
                     </div>

                     <div className="flex items-center gap-2 bg-adoptly-bg/50 p-2 rounded-lg">
                        <span className="material-symbols-rounded text-adoptly-muted text-base">pets</span>
                        <span className="text-adoptly-dark font-medium text-sm flex-1">Interés en: <span className="font-bold">{req.petName}</span></span>
                     </div>

                     <div className="flex gap-3 pt-2">
                        <select
                           value={req.status}
                           onChange={(e) => updateRequestStatus(req.id, e.target.value)}
                           className={`flex-1 text-sm font-bold px-3 py-2.5 rounded-xl border border-transparent focus:ring-2 focus:ring-adoptly-neon/50 cursor-pointer outline-none shadow-sm ${req.status === 'Aprobado' ? 'bg-adoptly-neon/10 text-adoptly-dark border-adoptly-neon/50' :
                                 req.status === 'Rechazado' ? 'bg-red-50 text-red-600 border-red-200' :
                                    'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                        >
                           <option value="Enviada">🚀 Enviada</option>
                           <option value="En Revisión">👀 En Revisión</option>
                           <option value="Entrevista">💬 Entrevista</option>
                           <option value="Aprobado">✅ Aprobado</option>
                           <option value="Rechazado">❌ Rechazado</option>
                        </select>

                        <button onClick={() => setSelectedRequest(req)} className="flex-1 flex justify-center items-center gap-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-sm px-4 py-2.5 rounded-xl transition-colors shadow-sm border border-blue-100">
                           <span className="material-symbols-rounded text-base">visibility</span>
                           Detalles
                        </button>
                     </div>
                  </div>
               )) : (
                  <div className="text-center py-10 text-adoptly-muted">
                     <span className="material-symbols-rounded text-4xl mb-2 opacity-50">inbox</span>
                     <p>No hay solicitudes pendientes.</p>
                  </div>
               )}
            </div>
         </div>

         {/* Modal Details */}
         {selectedRequest && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-adoptly-dark/60 backdrop-blur-sm p-4">
               <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl p-6 animate-fade-in relative max-h-[90vh] overflow-y-auto">
                  <button onClick={() => setSelectedRequest(null)} className="absolute top-4 right-4 text-adoptly-muted hover:text-adoptly-dark">
                     <span className="material-symbols-rounded text-3xl">close</span>
                  </button>

                  <h2 className="text-xl font-extrabold text-adoptly-dark mb-4 flex items-center gap-2">
                     <div className="w-10 h-10 rounded-full bg-adoptly-neon/20 flex items-center justify-center text-adoptly-dark">
                        <span className="material-symbols-rounded text-xl">person_search</span>
                     </div>
                     Detalle de Solicitud
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <h3 className="text-xs font-bold text-adoptly-muted uppercase mb-2">Datos del Solicitante</h3>
                        <div className="space-y-1.5 text-adoptly-dark text-sm">
                           <p><span className="font-bold">Nombre:</span> {selectedRequest.applicantName}</p>
                           <p><span className="font-bold">DNI:</span> {selectedRequest.applicantDni}</p>
                           <p><span className="font-bold">Teléfono:</span> {selectedRequest.applicantPhone}</p>
                           <p><span className="font-bold">Dirección:</span> {selectedRequest.applicantAddress}</p>
                           <p><span className="font-bold">Hogar:</span> {selectedRequest.homeType}</p>
                        </div>
                     </div>
                     <div>
                        <h3 className="text-xs font-bold text-adoptly-muted uppercase mb-2">Mascota Interesada</h3>
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                           <img src={selectedRequest.petImage} className="w-14 h-14 rounded-lg object-cover bg-gray-200" />
                           <div>
                              <p className="font-bold text-base">{selectedRequest.petName}</p>
                              <p className="text-[10px] text-adoptly-muted">ID: {selectedRequest.petId.substring(0, 8)}...</p>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="mt-4">
                     <h3 className="text-xs font-bold text-adoptly-muted uppercase mb-2">Mensaje / Motivación</h3>
                     <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-adoptly-dark italic text-sm">
                        "{selectedRequest.reason}"
                     </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                     <button onClick={() => setSelectedRequest(null)} className="bg-adoptly-dark text-white font-bold py-2.5 px-6 rounded-xl hover:scale-105 transition-transform text-sm">
                        Cerrar Detalle
                     </button>
                  </div>
               </div>
            </div>
         )}

      </div>
   );
};

export default ShelterRequests;