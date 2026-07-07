const API_URL = 'http://localhost/capaFlex/Api/Public/index.php?url=';
const userId = localStorage.getItem('capaflex_user_id');

document.addEventListener('DOMContentLoaded', () => {
    if (!userId) {
        window.location.href = 'index.html';
        return;
    }
    carregarDashboard();
});

// --- CONTROLE DE NAVEGAÇÃO ENTRE ABAS (Sem refresh) ---
window.mudarAba = function(aba) {
    const menuDashboard = document.getElementById('menu-dashboard');
    const menuProdutos = document.getElementById('menu-produtos');
    
    const sessaoDashboard = document.getElementById('sessao-dashboard');
    const sessaoProdutos = document.getElementById('sessao-produtos');
    const tituloPagina = document.getElementById('titulo-pagina');

    // Remove estados ativos dos links do menu
    if (menuDashboard) menuDashboard.classList.remove('active');
    if (menuProdutos) menuProdutos.classList.remove('active');

    if (aba === 'dashboard') {
        if (menuDashboard) menuDashboard.classList.add('active');
        if (sessaoDashboard) sessaoDashboard.style.display = 'block';
        if (sessaoProdutos) sessaoProdutos.style.display = 'none';
        if (tituloPagina) tituloPagina.textContent = 'Dashboard de Vendas';
        carregarDashboard(); // Atualiza faturamento e tabela ao voltar
    } 
    else if (aba === 'produtos') {
        if (menuProdutos) menuProdutos.classList.add('active');
        if (sessaoDashboard) sessaoDashboard.style.display = 'none';
        if (sessaoProdutos) sessaoProdutos.style.display = 'block';
        if (tituloPagina) tituloPagina.textContent = 'Gestão de Produtos';
    }
    // Função para carregar o catálogo na tabela
async function carregarListaProdutos() {
    const tbody = document.getElementById('tabela-catalogo-produtos');
    
    try {
        const response = await fetch(`${API_URL}produtos`);
        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            tbody.innerHTML = '';
            
            resultado.dados.forEach(prod => {
                const precoFormatado = parseFloat(prod.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>#${prod.id}</td>
                    <td><img src="img/${prod.imagem_url}" width="40" height="40" style="border-radius: 6px; object-fit: cover;"></td>
                    <td style="font-weight: 600;">${prod.nome}</td>
                    <td style="color: #38bdf8; font-weight: bold;">${precoFormatado}</td>
                    <td>
                        <button onclick="deletarProduto(${prod.id})" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid #ef4444; padding: 6px 12px; border-radius: 6px; cursor: pointer; transition: 0.3s;" onmouseover="this.style.background='#ef4444'; this.style.color='#fff';" onmouseout="this.style.background='rgba(239, 68, 68, 0.1)'; this.style.color='#ef4444';">
                            <span class="material-symbols-outlined" style="font-size: 16px; vertical-align: middle;">delete</span> Excluir
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Erro ao carregar o catálogo.</td></tr>';
    }
}

// Lógica de exclusão que chama o verbo HTTP DELETE
window.deletarProduto = async function(id) {
    if (!confirm(`Tem certeza que deseja apagar o produto #${id} do catálogo? Essa ação não pode ser desfeita.`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}produtos&id=${id}`, {
            method: 'DELETE'
        });
        
        const resultado = await response.json();
        
        if (response.ok && resultado.status === 'sucesso') {
            alert("✅ " + resultado.mensagem);
            carregarListaProdutos(); // Recarrega a tabela para sumir com o produto apagado
        } else {
            alert("Erro: " + resultado.mensagem);
        }
    } catch (error) {
        alert("Erro de comunicação ao tentar excluir.");
    }
};
};

// --- CARREGAMENTO DE FATURAMENTO E TABELA DE PEDIDOS ---
async function carregarDashboard() {
    try {
        const response = await fetch(`${API_URL}dashboard&user_id=${userId}`, { method: 'GET' });
        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            const faturamento = parseFloat(resultado.dados.faturamento).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
            
            document.getElementById('total-vendas').textContent = faturamento;
            document.getElementById('pedidos-pendentes').textContent = resultado.dados.pendentes;

            const tbody = document.getElementById('tabela-pedidos');
            tbody.innerHTML = '';
            
            if(resultado.dados.pedidos.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">Nenhum pedido encontrado.</td></tr>';
            } else {
                resultado.dados.pedidos.forEach(pedido => {
                    const preco = parseFloat(pedido.valor_total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                    
                    let statusClass = 'status-pendente';
                    if (pedido.status === 'pago' || pedido.status === 'entregue') statusClass = 'status-pago';
                    if (pedido.status === 'cancelado') statusClass = 'status-erro';

                    const dataFormatada = new Date(pedido.data).toLocaleDateString('pt-BR');

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>#${pedido.id}</td>
                        <td>${dataFormatada}</td>
                        <td>${pedido.cliente}</td>
                        <td style="font-weight: bold; color: #38bdf8;">${preco}</td>
                        <td><span class="status-badge ${statusClass}">${pedido.status}</span></td>
                        <td>
                            <button class="btn-action" onclick="window.gerenciarStatus(${pedido.id}, '${pedido.status}')">Alterar Status</button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        } else {
            alert(resultado.mensagem);
            window.location.href = 'vitrine.html';
        }
    } catch (error) {
        console.error(error);
        document.getElementById('tabela-pedidos').innerHTML = '<tr><td colspan="6" style="color:red; text-align:center;">Erro de conexão com o banco.</td></tr>';
    }
}

// --- ALTERAÇÃO DO STATUS DO PEDIDO ---
window.gerenciarStatus = async function(pedidoId, statusAtual) {
    const novoStatus = prompt(`O status atual do pedido #${pedidoId} é "${statusAtual}".\nDigite o novo status (pendente, pago, processando, enviado, entregue, cancelado):`, statusAtual);
    
    if (!novoStatus || novoStatus.toLowerCase() === statusAtual.toLowerCase()) return;

    const listaStatusValidos = ['pendente', 'pago', 'processando', 'enviado', 'entregue', 'cancelado'];
    if (!listaStatusValidos.includes(novoStatus.toLowerCase())) {
        alert("Status inválido! Use apenas os termos configurados no banco de dados.");
        return;
    }

    const pacoteDados = {
        usuario_id: userId,
        pedido_id: pedidoId,
        novo_status: novoStatus.toLowerCase()
    };

    try {
        const response = await fetch(`${API_URL}atualizar_status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pacoteDados)
        });

        const resultado = await response.json();

        if (response.ok && resultado.status === 'sucesso') {
            alert(resultado.mensagem);
            carregarDashboard(); 
        } else {
            alert("Erro: " + resultado.mensagem);
        }
    } catch (error) {
        alert("Erro na comunicação com o servidor.");
        console.error(error);
    }
};

// --- CADASTRO DE NOVO PRODUTO COM ARQUIVO (MODO DEBUG) ---
document.getElementById('form-novo-produto').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('nome', document.getElementById('prod-nome').value);
    formData.append('preco', document.getElementById('prod-preco').value);
    formData.append('categoria_id', document.getElementById('prod-categoria').value);
    formData.append('descricao', document.getElementById('prod-desc').value);
    formData.append('estoque', 10); 
    
    const arquivoFoto = document.getElementById('prod-imagem').files[0];
    if (arquivoFoto) {
        formData.append('imagem', arquivoFoto);
    }

    try {
        const response = await fetch('http://localhost/capaFlex/Api/Public/index.php?url=produtos', {
            method: 'POST',
            body: formData
        });

        // 1. Lemos a resposta como TEXTO PURO primeiro para podermos ver o erro do PHP
        const textoBruto = await response.text();

        try {
            // 2. Tentamos converter para JSON
            const resultado = JSON.parse(textoBruto);
            
            if (response.ok && resultado.status === 'sucesso') {
                alert(`🎉 ${resultado.mensagem}`);
                this.reset(); 
                const labelArquivo = document.getElementById('nome-arquivo-selecionado');
                if (labelArquivo) labelArquivo.textContent = 'Clique para anexar a foto do produto (PNG, JPG)';
            } else {
                alert(`Erro: ${resultado.mensagem}`);
            }
        } catch (erroParse) {
            // Se der erro no parse, sabemos que o PHP devolveu HTML com erro!
            console.error("🔥 O PHP CRASHOU! Aqui está o erro exato que ele devolveu:");
            console.error(textoBruto);
            alert("O PHP encontrou um erro! Aperte F12, vá na aba 'Console' e leia a mensagem em vermelho para descobrirmos o que falhou no back-end.");
        }

    } catch (erro) {
        console.error("Falha na rede:", erro);
        alert("Ocorreu um erro de conexão com o servidor.");
    }
});

// --- LOGOUT RÁPIDO ---
window.sairPainel = function() {
    localStorage.removeItem('capaflex_user_id');
    window.location.href = 'index.html';
};