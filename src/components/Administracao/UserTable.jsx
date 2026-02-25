// import { useEffect } from "react";
// import { useUsuariosStore } from "../../store/useUsuariosStore";
// import { FiEdit2, FiTrash2 } from "react-icons/fi";
// import"../../css/Administration.css"

// export default function UserTable() {
//   const { usuarios, carregar, remover } = useUsuariosStore();

//   useEffect(() => {
//     carregar();
//   }, []);

//   // Mock temporário
//   const getStatus = () => {
//     return Math.random() > 0.3 ? "Ativo" : "Inativo";
//   };

//   const getLastAccess = () => {
//     return "15/01/2024, 10:30:00";
//   };

//   return (
//     <table className="admin-table">
//       <thead>
//         <tr>
//           <th>Nome</th>
//           <th>E-mail</th>
//           <th>Perfil</th>
//           <th>Status</th>
//           <th>Último Acesso</th>
//           <th>Ações</th>
//         </tr>
//       </thead>

//       <tbody>
//         {usuarios?.map((u) => {
//           const status = getStatus();

//           return (
//             <tr key={u.id}>
//               <td>{u.nome}</td>
//               <td>{u.email}</td>

//               {/* PERFIL */}
//               <td>
//                 <span className={`badge role-${u.role.toLowerCase()}`}>
//                   {u.role}
//                 </span>
//               </td>

//               {/* STATUS */}
//               <td>
//                 <span
//                   className={`badge status-${
//                     status === "Ativo"
//                       ? "active"
//                       : "inactive"
//                   }`}
//                 >
//                   {status}
//                 </span>
//               </td>

//               {/* ÚLTIMO ACESSO */}
//               <td>{getLastAccess()}</td>

//               {/* AÇÕES */}
//               <td className="actions">
//                 <FiEdit2 className="icon edit" />

//                 <FiTrash2
//                   className="icon delete"
//                   onClick={() => remover(u.id)}
//                 />
//               </td>
//             </tr>
//           );
//         })}
//       </tbody>
//     </table>
//   );
// }
