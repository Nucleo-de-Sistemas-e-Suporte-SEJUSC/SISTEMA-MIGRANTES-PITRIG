import React, { useState } from 'react';
import { FiSearch, FiBell, FiUser, FiLogOut } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore'; // ← importa o store
import '../css/Header.css';

const UserDropdown = ({ onClose }) => {
    const navigate = useNavigate();
    const logout   = useAuthStore((s) => s.logout); // ← usa o logout do store

    const handleLogout = () => {
        logout();          // limpa token + user do store E do localStorage
        if (onClose) onClose();
        navigate('/login');
    };

    return (
        <div className="dropdown-menu user-dropdown">
            <ul>
                <li><FiUser size={16} /> Meu Perfil</li>
                <li className="separator"></li>
                <li className="logout" onClick={handleLogout}>
                    <FiLogOut size={16} /> Sair
                </li>
            </ul>
        </div>
    );
};

const NotificationDropdown = ({ notifications }) => (
    <div className="dropdown-menu notification-dropdown">
        <div className="dropdown-header">Notificações ({notifications.length})</div>
        {notifications.length > 0 ? (
            <ul>
                {notifications.map((notif, index) => (
                    <li key={index} className={notif.read ? 'read' : 'unread'}>
                        <span className="notif-dot"></span>
                        {notif.message}
                        <span className="notif-time">{notif.time}</span>
                    </li>
                ))}
                <li className="view-all">Ver todas</li>
            </ul>
        ) : (
            <div className="no-notifications">Nenhuma notificação nova.</div>
        )}
    </div>
);

const Header = ({ isSidebarOpen }) => {
    const [isUserDropdownOpen,         setIsUserDropdownOpen]         = useState(false);
    const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);

    // Pega o nome do usuário logado para exibir no header
    const user = useAuthStore((s) => s.user);
    const userName = user?.nome ?? user?.name ?? 'Admin';

    const notifications = [
        { message: 'Novo agendamento confirmado.', time: '10 min', read: false },
        { message: '2 Agendamentos Pendentes.',    time: '1 hr',   read: true  },
    ];
    const notificationCount = notifications.filter(n => !n.read).length;

    const toggleUserDropdown = () => {
        setIsUserDropdownOpen(prev => !prev);
        setIsNotificationDropdownOpen(false);
    };

    const toggleNotificationDropdown = () => {
        setIsNotificationDropdownOpen(prev => !prev);
        setIsUserDropdownOpen(false);
    };

    return (
        <header className={`header-container ${!isSidebarOpen ? 'header-compact' : ''}`}>
            <div className="header-left">
                <h1 className="header-logo">PITRIG</h1>
            </div>

            <div className="header-search">
                <div className="search-bar">
                    <FiSearch className="search-icon" size={20} />
                    <input type="text" placeholder="Buscar migrante por nome, documento..." />
                </div>
            </div>

            <div className="header-right">
                {/* Notificações */}
                <div className="notification-wrapper">
                    <div className="notification-icon-container clickable" onClick={toggleNotificationDropdown}>
                        <FiBell size={24} />
                        {notificationCount > 0 && (
                            <span className="notification-badge">{notificationCount}</span>
                        )}
                    </div>
                    {isNotificationDropdownOpen && (
                        <NotificationDropdown notifications={notifications} />
                    )}
                </div>

                {/* Perfil */}
                <div className="user-profile-wrapper">
                    <div className="user-profile clickable" onClick={toggleUserDropdown}>
                        <FiUser size={24} />
                        <span className="user-name">{userName}</span>
                    </div>
                    {isUserDropdownOpen && <UserDropdown onClose={toggleUserDropdown} />}
                </div>
            </div>
        </header>
    );
};

export default Header;