let baseDeConhecimento = [];
let explicacoes = {};

document.addEventListener('DOMContentLoaded', () => {
    // Carrega os dois arquivos JSON em paralelo
    Promise.all([
        fetch('data.json').then(response => response.json()),
        fetch('explicacoes.json').then(response => response.json())
    ]).then(([data, expls]) => {
        baseDeConhecimento = data;
        explicacoes = expls;
        exibirResultados(baseDeConhecimento); // Exibe todos ao carregar
    }).catch(error => console.error('Erro ao carregar os dados:', error));

    const buscaInput = document.getElementById('busca-input');
    buscaInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            iniciarBusca();
        }
    });

    // Lógica para fechar o modal
    const modal = document.getElementById('modal-explicacao');
    const btnFechar = document.getElementById('modal-fechar');
    btnFechar.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    // Fecha o modal se clicar fora do conteúdo
    modal.addEventListener('click', (event) => {
        if (event.target === modal) modal.style.display = 'none';
    });
});

function iniciarBusca() {
    const termoBusca = document.getElementById('busca-input').value.toLowerCase();
    if (termoBusca.trim() === '') {
        exibirResultados(baseDeConhecimento);
        return;
    }

    const resultados = baseDeConhecimento.filter(item =>
        item.nome.toLowerCase().includes(termoBusca) ||
        item.tags.some(tag => tag.toLowerCase().includes(termoBusca))
    );

    exibirResultados(resultados);
}

function exibirResultados(resultados) {
    const container = document.querySelector('.card-container');
    container.innerHTML = ''; // Limpa os resultados anteriores

    if (resultados.length === 0) {
        container.innerHTML = '<p>Nenhum resultado encontrado.</p>';
        return;
    }

    resultados.forEach(item => {
        const card = document.createElement('article');
        
        // 1. Monta todo o HTML do card como uma string
        const tagsHTML = item.tags.map(tag => 
            `<span class="tag" data-tag="${tag.toLowerCase()}">${tag}</span>`
        ).join('');

        card.innerHTML = `
            <h2>
                <i class="${item.icon_class}" style="font-size: 1.5rem; vertical-align: middle; margin-right: 0.5rem;"></i> 
                ${item.nome}
            </h2>
            <p>${item.descricao}</p>
            <a href="${item.link}" target="_blank">Ver mais</a>
            <div class="tags-container">
                ${tagsHTML}
            </div>
        `;

        // 2. Adiciona o card ao container
        container.appendChild(card);

        // 3. Agora que o card está no DOM, busca as tags e adiciona os eventos
        card.querySelectorAll('.tag').forEach(tagElement => {
            tagElement.addEventListener('click', (event) => {
                event.stopPropagation(); // Impede que o clique na tag se propague para o card
                const tagName = tagElement.getAttribute('data-tag');
                abrirModalExplicacao(tagName);
            });
        });
    });
}

function abrirModalExplicacao(tag) {
    const explicacao = explicacoes[tag];
    if (explicacao) {
        document.getElementById('modal-titulo').textContent = explicacao.titulo;
        document.getElementById('modal-descricao').textContent = explicacao.descricao;
        document.getElementById('modal-explicacao').style.display = 'flex';
    } else {
        console.warn(`Nenhuma explicação encontrada para a tag: ${tag}`);
    }
}