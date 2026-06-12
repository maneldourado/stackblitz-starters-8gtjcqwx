// app/components/Sidebar.tsx
'use client';

import { useState, useEffect } from 'react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  menuItems: { id: string; icon: string; label: string }[];
  activeModule: string;
  setActiveModule: (id: string) => void;
  styles: any;
  user?: any;
  perfil?: any;
  onLogout?: () => void;
}

export default function Sidebar({
  collapsed,
  setCollapsed,
  menuItems,
  activeModule,
  setActiveModule,
  styles,
  user,
  perfil,
  onLogout,
}: SidebarProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Detectar tamanho da tela
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 767);
      setIsTablet(width >= 768 && width <= 1023);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Fechar menu mobile ao clicar em um item
  const handleNavigation = (moduleId: string) => {
    setActiveModule(moduleId);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  // Determinar largura do sidebar
  let sidebarWidth = '260px';
  if (collapsed && !isMobile && !isTablet) {
    sidebarWidth = '70px';
  } else if (isTablet && !collapsed && !mobileOpen) {
    sidebarWidth = '220px';
  } else if (isTablet && collapsed && !mobileOpen) {
    sidebarWidth = '60px';
  } else if (isMobile) {
    sidebarWidth = '250px';
  }

  // Classes CSS para responsividade
  const sidebarClass = `
    sidebar
    ${collapsed && !isMobile && !isTablet ? 'sidebar-collapsed' : ''}
    ${isTablet && collapsed ? 'sidebar-tablet-collapsed' : ''}
    ${mobileOpen ? 'sidebar-mobile-open' : ''}
  `;

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      alert('Sair do sistema');
    }
  };

  // Nome do usuário para exibir (prioriza perfil.nome, depois user.email)
  const nomeUsuario =
    perfil?.nome ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Usuário';
  const cargoUsuario = perfil?.cargo || 'Colaborador';
  const perfilTipo = perfil?.perfil || 'usuario';
  const primeiraLetra = nomeUsuario.charAt(0).toUpperCase();

  // Texto do perfil
  const getPerfilTexto = () => {
    if (perfilTipo === 'admin') return 'Administrador';
    if (perfilTipo === 'medico') return 'Médico';
    if (perfilTipo === 'enfermeiro') return 'Enfermeiro';
    return 'Usuário';
  };

  return (
    <>
      {/* Overlay para celular */}
      {isMobile && mobileOpen && (
        <div
          className="sidebar-overlay active"
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 998,
          }}
        />
      )}

      <aside
        className={sidebarClass}
        style={{
          ...styles.sidebar,
          width: sidebarWidth,
          position: isMobile ? 'fixed' : 'fixed',
          left: isMobile && !mobileOpen ? '-250px' : '0',
          transition: 'all 0.3s ease',
          zIndex: 999,
        }}
      >
        <div style={styles.sidebarHeader}>
          <div style={styles.logo}>
            <i className="fas fa-heartbeat" style={styles.logoIcon}></i>
            {(!collapsed || isMobile || isTablet) && (
              <span style={styles.logoText}>
                {isMobile ? 'CONTINENTAL' : 'CONTINENTAL SAÚDE'}
              </span>
            )}
          </div>

          {/* Botão toggle - visível apenas em desktop/tablet */}
          {!isMobile && (
            <button
              style={styles.toggleBtn}
              onClick={() => setCollapsed(!collapsed)}
            >
              <i
                className={`fas fa-chevron-${collapsed ? 'right' : 'left'}`}
              ></i>
            </button>
          )}

          {/* Botão fechar - apenas em mobile */}
          {isMobile && mobileOpen && (
            <button
              style={{
                ...styles.toggleBtn,
                position: 'absolute',
                right: '10px',
                top: '15px',
              }}
              onClick={() => setMobileOpen(false)}
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>

        <nav style={styles.sidebarNav}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              style={{
                ...styles.navItem,
                ...(activeModule === item.id ? styles.navItemActive : {}),
                justifyContent:
                  collapsed && !isMobile && !isTablet ? 'center' : 'flex-start',
                padding:
                  collapsed && !isMobile && !isTablet ? '12px' : '12px 20px',
              }}
              onClick={() => handleNavigation(item.id)}
              title={isMobile || (collapsed && !isMobile) ? item.label : ''}
            >
              <i className={`fas ${item.icon}`} style={styles.navIcon}></i>
              {(!collapsed || isMobile || isTablet) && (
                <span style={styles.navLabel}>{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Informações do usuário logado (sidebar expandido) */}
        {user && (!collapsed || isMobile || isTablet) && (
          <div
            style={{
              padding: '12px 20px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              marginTop: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#2c7da0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '18px',
                  color: 'white',
                }}
              >
                {primeiraLetra}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'white',
                  }}
                >
                  {nomeUsuario}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'rgba(255,255,255,0.7)',
                  }}
                >
                  {cargoUsuario} • {getPerfilTexto()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Versão collapsed do usuário (apenas ícone) */}
        {user && collapsed && !isMobile && !isTablet && (
          <div
            style={{
              padding: '12px 0',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              marginTop: 'auto',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#2c7da0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '18px',
                color: 'white',
                margin: '0 auto',
              }}
              title={nomeUsuario}
            >
              {primeiraLetra}
            </div>
          </div>
        )}

        <div style={styles.sidebarFooter}>
          <button
            style={{
              ...styles.logoutBtnSidebar,
              justifyContent:
                collapsed && !isMobile && !isTablet ? 'center' : 'flex-start',
            }}
            onClick={handleLogout}
          >
            <i className="fas fa-sign-out-alt"></i>
            {(!collapsed || isMobile || isTablet) && <span>Sair</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
