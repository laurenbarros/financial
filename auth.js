const API_URL = 'http://localhost:3000/api/auth';
let isLogin = true;

// Alterna a tela dinamicamente entre Login e Cadastro
document.getElementById('toggle-auth').addEventListener('click', () => {
  isLogin = !isLogin;
  document.getElementById('auth-title').innerText = isLogin ? 'Login' : 'Cadastro';
  document.getElementById('btn-submit').innerText = isLogin ? 'Entrar' : 'Cadastrar';
  document.getElementById('toggle-auth').innerText = isLogin ? 'Não tem conta? Cadastre-se aqui.' : 'Já tem conta? Faça Login.';
});

// Envia os dados do formulário para o Servidor Backend
document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  const endpoint = isLogin ? '/login' : '/register';
  
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    // Se o servidor retornar algum erro (ex: senha errada, email já cadastrado)
    if (!response.ok) {
      alert(data.error || data.errors?.[0]?.msg || 'Erro na operação');
      return;
    }
    
    if (isLogin) {
      // Salva o Token de segurança do usuário no navegador e entra no app
      localStorage.setItem('token', data.token);
      window.location.href = 'dashboard.html';
    } else {
      alert('Cadastro realizado com sucesso! Agora faça o login.');
      isLogin = true;
      document.getElementById('auth-form').reset();
      document.getElementById('toggle-auth').click();
    }
  } catch (err) {
    alert('Erro ao conectar com o servidor. O seu backend está ligado?');
  }
});