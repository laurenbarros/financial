const API_URL = 'http://localhost:3000/api/finance';
const token = localStorage.getItem('token');

// Proteção: Se não tiver logado, expulsa de volta para a tela de login
if (!token) {
  window.location.href = 'index.html';
}

// Busca todos os dados financeiros atuais do Banco de Dados e renderiza na tela
const fetchDashboard = async () => {
  try {
    const res = await fetch(`${API_URL}/dashboard`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error();
    const data = await res.json();

    // Atualiza os blocos superiores com valores reais
    document.getElementById('val-balance').innerText = `R$ ${data.balance.toFixed(2)}`;
    document.getElementById('val-earnings').innerText = `R$ ${data.earnings.toFixed(2)}`;
    document.getElementById('val-savings').innerText = `R$ ${data.savings.toFixed(2)}`;
    document.getElementById('val-expenses').innerText = `R$ ${data.totalExpenses.toFixed(2)}`;
    document.getElementById('val-leftover').innerText = `R$ ${data.leftover.toFixed(2)}`;

    // Limpa e recria a lista visual das despesas
    const listContainer = document.getElementById('expense-list-container');
    listContainer.innerHTML = '';
    
    if(data.expenses.length === 0) {
      listContainer.innerHTML = `<li style="color: var(--text-muted); padding: 10px;">Nenhuma despesa lançada ainda.</li>`;
    }

    data.expenses.forEach(exp => {
      const li = document.createElement('li');
      li.className = 'expense-item';
      li.innerHTML = `
        <span><strong>${exp.description}</strong> <small style="color:var(--text-muted)">(${exp.category})</small> — R$ ${exp.value.toFixed(2)}</span>
        <button class="btn-del" data-id="${exp.id}">Excluir</button>
      `;
      listContainer.appendChild(li);
    });
  } catch (err) {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  }
};

// Salva o planejamento base do mês
document.getElementById('setup-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const balance = document.getElementById('set-balance').value;
  const earnings = document.getElementById('set-earnings').value;
  const savings = document.getElementById('set-savings').value;

  await fetch(`${API_URL}/setup`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ balance, earnings, savings })
  });
  fetchDashboard();
  document.getElementById('setup-form').reset();
});

// Envia uma nova despesa para salvar no banco de dados
document.getElementById('expense-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const description = document.getElementById('exp-desc').value;
  const value = document.getElementById('exp-val').value;
  const category = document.getElementById('exp-cat').value;

  await fetch(`${API_URL}/expense`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ description, value, category })
  });
  fetchDashboard();
  document.getElementById('expense-form').reset();
});

// Remove uma despesa ao clicar no botão Excluir
document.getElementById('expense-list-container').addEventListener('click', async (e) => {
  if (e.target.classList.contains('btn-del')) {
    const id = e.target.getAttribute('data-id');
    if (confirm('Deseja realmente deletar essa despesa?')) {
      await fetch(`${API_URL}/expense/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchDashboard();
    }
  }
});

// Ação do Botão de Logout (Sair)
document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('token');
  window.location.href = 'index.html';
});

// Inicia chamando as funções assim que a página abre
fetchDashboard();