const API_URL = 'http://localhost/capaFlex/Api/Public/index.php?url=';
const userId = localStorage.getItem('capaflex_user_id');

document.addEventListener('DOMContentLoaded', () => {
    if (!userId) {
        window.location.href = 'index.html';
        return;
    }
    carregarDashboard();
});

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
                    
                    // Define a classe CSS dinamicamente com base no status do banco
                    let statusClass = 'status-pendente';
                    if (pedido.status === 'pago' || pedido.status === 'entregue') statusClass = 'status-pago';
                    if (pedido.status === 'cancelado') statusClass = 'status-erro'; // Se quiser criar essa cor depois no CSS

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

// NOVA FUNÇÃO: Dispara a alteração do status e envia via POST para o PHP
window.gerenciarStatus = async function(pedidoId, statusAtual) {
    const novoStatus = prompt(`O status atual do pedido #${pedidoId} é "${statusAtual}".\nDigite o novo status (pendente, pago, processando, enviado, entregue, cancelado):`, statusAtual);
    
    // Se o usuário cancelou o prompt ou digitou o mesmo status, não faz nada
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
            carregarDashboard(); // Recarrega a tabela de forma assíncrona trazendo os novos dados e o faturamento recalculado!
        } else {
            alert("Erro: " + resultado.mensagem);
        }
    } catch (error) {
        alert("Erro na comunicação com o servidor.");
        console.error(error);
    }
};

window.sairPainel = function() {
    localStorage.removeItem('capaflex_user_id');
    window.location.href = 'index.html';
};