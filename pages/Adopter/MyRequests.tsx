import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Link } from 'react-router-dom';

type FilterType = 'Todas' | 'Enviada' | 'En Revisión' | 'Entrevista' | 'Decisión';

const MyRequests: React.FC = () => {
   const { requests, currentUser, getPetById } = useData();
   const [filter, setFilter] = useState<FilterType>('Todas');

   // Filter requests for current logged in user
   const myRequests = requests.filter(r => r.userId === currentUser?.id);

   // Logic to determine step status (completed, current, pending)
   const getStepStatus = (reqStatus: string, stepName: string) => {
      const steps = ['Enviada', 'En Revisión', 'Entrevista', 'Decisión'];

      // Normalize status for Decision phase
      let currentStatusIndex = steps.indexOf(reqStatus);
      if (reqStatus === 'Aprobado' || reqStatus === 'Rechazado') currentStatusIndex = 3;

      const stepIndex = steps.indexOf(stepName);

      if (stepIndex < currentStatusIndex) return 'completed';
      if (stepIndex === currentStatusIndex) return 'current';
      return 'pending';
   };

   const filteredRequests = myRequests.filter(req => {
      if (filter === 'Todas') return true;
      if (filter === 'Enviada') return req.status === 'Enviada';
      if (filter === 'En Revisión') return req.status === 'En Revisión';
      if (filter === 'Entrevista') return req.status === 'Entrevista';
      if (filter === 'Decisión') return req.status === 'Aprobado' || req.status === 'Rechazado';
      return true;
   });

   const getStatusMessage = (status: string) => {
      switch (status) {
         case 'Enviada': return "Tu solicitud ha sido recibida exitosamente. El refugio comenzará a revisarla pronto.";
         case 'En Revisión': return "Nuestro equipo está revisando tus referencias. Te notificaremos en 24-48 horas.";
         case 'Entrevista': return "¡Queremos conocerte! El refugio se pondrá en contacto contigo para agendar una videollamada o visita.";
         case 'Aprobado': return "¡Felicidades! Tu solicitud ha sido aprobada. Revisa tu correo para los siguientes pasos de adopción.";
         case 'Rechazado': return "Lo sentimos, en esta ocasión no hemos podido proceder con la adopción. Te invitamos a seguir buscando.";
         default: return "Estado desconocido.";
      }
   };

   const getStatusIcon = (status: string) => {
      if (status === 'Aprobado') return 'celebration';
      if (status === 'Rechazado') return 'cancel';
      if (status === 'Entrevista') return 'groups';
      return 'info';
   };

   const tabs: { label: string; value: FilterType; count: number }[] = [
      { label: 'Todas', value: 'Todas', count: myRequests.length },
      { label: 'Enviada', value: 'Enviada', count: myRequests.filter(r => r.status === 'Enviada').length },
      { label: 'En Revisión', value: 'En Revisión', count: myRequests.filter(r => r.status === 'En Revisión').length },
      { label: 'Entrevista', value: 'Entrevista', count: myRequests.filter(r => r.status === 'Entrevista').length },
      { label: 'Decisión', value: 'Decisión', count: myRequests.filter(r => r.status === 'Aprobado' || r.status === 'Rechazado').length },
   ];

   return (
      <div className="space-y-8 animate-fade-in pb-10">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
               <h1 className="text-3xl font-extrabold text-adoptly-dark tracking-tight">Mis Solicitudes</h1>
               <p className="text-adoptly-muted font-medium">Sigue el estado de tus solicitudes de adopción en tiempo real.</p>
            </div>
         </div>

         {/* Tabs / Filters Layout Improved for Mobile */}
         <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
            <div className="inline-flex gap-2 p-1.5 bg-white rounded-2xl shadow-sm border border-adoptly-muted/10 w-max">
               {tabs.map(tab => (
                  <button
                     key={tab.value}
                     onClick={() => setFilter(tab.value)}
                     className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-2 group flex-shrink-0 ${filter === tab.value
                           ? 'bg-adoptly-dark text-adoptly-neon shadow-md'
                           : 'text-adoptly-muted hover:bg-adoptly-bg hover:text-adoptly-dark'
                        }`}
                  >
                     {tab.label}
                     <span className={`px-2 py-0.5 rounded-full text-xs font-bold transition-colors ${filter === tab.value ? 'bg-white/20 text-white' : 'bg-adoptly-bg text-adoptly-dark group-hover:bg-adoptly-muted/20'
                        }`}>
                        {tab.count}
                     </span>
                  </button>
               ))}
            </div>
         </div>

         {/* Requests List */}
         <div className="grid gap-8">
            {filteredRequests.length > 0 ? (
               filteredRequests.map(req => {
                  const petDetails = getPetById(req.petId); // Get full pet details for the card

                  return (
                     <div key={req.id} className="bg-white rounded-3xl shadow-soft border border-adoptly-muted/10 overflow-hidden hover:shadow-lg transition-shadow duration-300">

                        {/* Top Section: Pet Info */}
                        <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                           <div className="w-full md:w-32 md:h-32 rounded-2xl overflow-hidden flex-shrink-0 relative shadow-sm">
                              <img src={req.petImage} alt={req.petName} className="w-full h-full object-cover" />
                           </div>

                           <div className="flex-1">
                              <div className="flex justify-between items-start mb-2">
                                 <div className="flex items-center gap-3">
                                    <h2 className="text-2xl font-extrabold text-adoptly-dark">{req.petName}</h2>
                                    <span className="bg-adoptly-bg text-adoptly-muted text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                                       ID: #{req.petId.substring(0, 6).toUpperCase()}
                                    </span>
                                 </div>
                                 <Link to={`/pet/${req.petId}`} className="text-adoptly-neon font-bold text-sm flex items-center hover:text-adoptly-dark transition-colors">
                                    Ver Detalles <span className="material-symbols-rounded text-lg">chevron_right</span>
                                 </Link>
                              </div>

                              {petDetails && (
                                 <p className="text-adoptly-muted font-medium mb-2">
                                    {petDetails.breed} • {petDetails.gender} • {petDetails.age} Años
                                 </p>
                              )}

                              <p className="text-xs text-gray-400 font-medium">
                                 Solicitud enviada el {req.date}
                              </p>
                           </div>
                        </div>

                        {/* Middle Section: Progress Stepper */}
                        <div className="px-4 sm:px-8 pb-8 pt-2">
                           <div className="relative">
                              {/* Connecting Line */}
                              <div className="absolute top-4 sm:top-5 left-[10%] w-[80%] h-0.5 bg-gray-100 -z-10"></div>

                              <div className="flex justify-between w-full">
                                 {/* Step 1: Enviada */}
                                 <StepItem
                                    status={getStepStatus(req.status, 'Enviada')}
                                    icon="send"
                                    label="Enviada"
                                 />
                                 {/* Step 2: En Revisión */}
                                 <StepItem
                                    status={getStepStatus(req.status, 'En Revisión')}
                                    icon="assignment_ind"
                                    label="En Revisión"
                                 />
                                 {/* Step 3: Entrevista */}
                                 <StepItem
                                    status={getStepStatus(req.status, 'Entrevista')}
                                    icon="groups"
                                    label="Entrevista"
                                 />
                                 {/* Step 4: Decisión (Dynamic Label & Icon) */}
                                 <StepItem
                                    status={getStepStatus(req.status, 'Decisión')}
                                    icon={req.status === 'Aprobado' ? 'celebration' : req.status === 'Rechazado' ? 'cancel' : 'flag'}
                                    label={req.status === 'Aprobado' ? 'Aprobado' : req.status === 'Rechazado' ? 'Rechazado' : 'Decisión'}
                                    finalState={req.status === 'Aprobado' ? 'success' : req.status === 'Rechazado' ? 'error' : undefined}
                                 />
                              </div>
                           </div>
                        </div>

                        {/* Bottom Section: Status Message */}
                        <div className={`p-5 flex items-start gap-3 border-t ${req.status === 'Aprobado' ? 'bg-green-50 border-green-100 text-green-800' :
                              req.status === 'Rechazado' ? 'bg-red-50 border-red-100 text-red-800' :
                                 'bg-adoptly-bg/30 border-adoptly-muted/10 text-adoptly-dark'
                           }`}>
                           <span className={`material-symbols-rounded text-xl ${req.status === 'Aprobado' ? 'text-green-600' :
                                 req.status === 'Rechazado' ? 'text-red-500' :
                                    'text-adoptly-neon'
                              }`}>
                              {getStatusIcon(req.status)}
                           </span>
                           <p className="text-sm font-medium leading-relaxed">
                              {getStatusMessage(req.status)}
                           </p>
                        </div>

                     </div>
                  );
               })
            ) : (
               <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-adoptly-muted/30">
                  <div className="w-16 h-16 bg-adoptly-bg rounded-full flex items-center justify-center mx-auto mb-4">
                     <span className="material-symbols-rounded text-3xl text-adoptly-muted">inbox</span>
                  </div>
                  <h3 className="text-xl font-bold text-adoptly-dark">No se encontraron solicitudes</h3>
                  <p className="text-adoptly-muted">No tienes ninguna solicitud en esta categoría.</p>
               </div>
            )}
         </div>
      </div>
   );
};

// Sub-component for Stepper Item to keep code clean
const StepItem = ({ status, icon, label, finalState }: { status: 'completed' | 'current' | 'pending', icon: string, label: string, finalState?: 'success' | 'error' }) => {
   let circleClass = "bg-gray-100 text-gray-400";
   let textClass = "text-gray-400";
   let iconContent = icon;

   if (status === 'completed') {
      circleClass = "bg-adoptly-neon text-adoptly-dark shadow-neon";
      textClass = "text-adoptly-dark font-bold";
      iconContent = "check";
   } else if (status === 'current') {
      circleClass = "bg-adoptly-neon text-adoptly-dark ring-4 ring-adoptly-neon/20 shadow-neon";
      textClass = "text-adoptly-dark font-extrabold";

      if (finalState === 'error') {
         circleClass = "bg-red-500 text-white ring-4 ring-red-200 shadow-none";
         textClass = "text-red-600 font-extrabold";
         iconContent = "close";
      } else if (finalState === 'success') {
         textClass = "text-green-600 font-extrabold";
      }
   }

   return (
      <div className="flex flex-col items-center gap-1 sm:gap-2 relative z-10 flex-1">
         <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-500 ${circleClass}`}>
            <span className="material-symbols-rounded text-base sm:text-xl">{iconContent}</span>
         </div>
         <span className={`text-[10px] sm:text-xs ${textClass} transition-colors duration-300 text-center leading-tight sm:px-1`}>{label}</span>
      </div>
   );
};

export default MyRequests;