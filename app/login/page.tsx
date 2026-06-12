// app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro('');

    console.log('Tentando login com:', email);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: senha,
      });

      console.log('Resposta:', { data, error });

      if (error) {
        setErro(error.message);
        setLoading(false);
        return;
      }

      if (data?.session) {
        console.log('Login sucesso! Redirecionando...');
        // Forçar redirecionamento
        window.location.href = '/';
      } else {
        setErro('Erro ao fazer login');
        setLoading(false);
      }
    } catch (err) {
      console.error('Erro:', err);
      setErro('Erro ao conectar com o servidor');
      setLoading(false);
    }
  };

  // Estilos
  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #1e4a6b 0%, #2c7da0 100%)',
    padding: '20px',
  };

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '24px',
    padding: '40px',
    maxWidth: '450px',
    width: '100%',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
  };

  const logoStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '32px',
  };

  const logoIconStyle: React.CSSProperties = {
    fontSize: '48px',
    color: '#2c7da0',
    marginBottom: '12px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1e4a6b',
    textAlign: 'center',
    marginBottom: '8px',
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: '32px',
  };

  const inputGroupStyle: React.CSSProperties = {
    marginBottom: '20px',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#495057',
    marginBottom: '8px',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    fontSize: '16px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    outline: 'none',
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    fontWeight: 600,
    color: 'white',
    background: '#2c7da0',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    marginTop: '12px',
  };

  const errorStyle: React.CSSProperties = {
    background: '#f8d7da',
    color: '#721c24',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '14px',
    marginBottom: '20px',
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={logoStyle}>
          <i className="fas fa-heartbeat" style={logoIconStyle}></i>
          <h1 style={titleStyle}>CONTINENTAL HEALTH</h1>
          <p style={subtitleStyle}>Sistema de Saúde Ocupacional</p>
        </div>

        {erro && <div style={errorStyle}>{erro}</div>}

        <form onSubmit={handleLogin}>
          <div style={inputGroupStyle}>
            <label style={labelStyle}>E-mail</label>
            <input
              type="email"
              style={inputStyle}
              placeholder="admin@continental.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={inputGroupStyle}>
            <label style={labelStyle}>Senha</label>
            <input
              type="password"
              style={inputStyle}
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>

          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? <i className="fas fa-spinner fa-spin"></i> : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
