// Arquivo de scripts para interatividade e máscaras
document.addEventListener('DOMContentLoaded', () => {
    
    // =========================================
    // 1. Definição de Seletores
    // =========================================
    const elements = {
        cpfInput: document.getElementById('cpf'),
        telefoneInput: document.getElementById('telefone'),
        cepInput: document.getElementById('cep'),
        enderecoInput: document.getElementById('endereco'),
        cidadeInput: document.getElementById('cidade'),
        estadoSelect: document.getElementById('estado'),
        form: document.getElementById('cadastroForm'),
        checkVoluntario: document.getElementById('interesseVoluntario'),
        checkDoador: document.getElementById('interesseDoador'),
        avisoContribuicao: document.getElementById('avisoContribuicao')
    };

    // =========================================
    // 2. Funções de Máscara
    // =========================================

    /**
     * Remove caracteres não numéricos e aplica o template de máscara.
     * @param {HTMLInputElement} input - O elemento de input.
     * @param {string} template - O template da máscara (ex: '###.###.###-##').
     */
    const applyGenericMask = (input, template) => {
        if (!input) return;

        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, ''); // Limpa
            let masked = '';
            let k = 0;

            for (let i = 0; i < template.length; i++) {
                if (k >= value.length) break;

                if (template[i] === '#') {
                    masked += value[k++];
                } else {
                    masked += template[i];
                }
            }
            e.target.value = masked;
        });
    };
    
    // Máscara de Telefone (lógica de 8 ou 9 dígitos)
    const applyTelefoneMask = (input) => {
        if (!input) return;
        
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '').substring(0, 11);
            let masked = '';

            if (value.length > 0) {
                masked += '(' + value.substring(0, 2);
            }
            if (value.length > 2) {
                // Se tiver 9 dígitos no meio (celular)
                if (value.length > 10) { 
                    masked += ') ' + value.substring(2, 7) + '-' + value.substring(7, 11);
                } 
                // Se tiver 8 dígitos no meio (fixo)
                else if (value.length > 6) { 
                    masked += ') ' + value.substring(2, 6) + '-' + value.substring(6, 10);
                } 
                // Em preenchimento
                else {
                    masked += ') ' + value.substring(2);
                }
            }
            e.target.value = masked;
        });
    };


    // Aplica as máscaras nos campos obrigatórios
    applyGenericMask(elements.cpfInput, '###.###.###-##');
    applyGenericMask(elements.cepInput, '#####-###');
    applyTelefoneMask(elements.telefoneInput);


    // =========================================
    // 3. Busca de Endereço por CEP (ViaCEP)
    // =========================================

    const fetchAddressByCEP = async () => {
        const { cepInput, enderecoInput, cidadeInput, estadoSelect } = elements;
        
        // Verifica se todos os campos necessários existem no DOM
        if (!cepInput || !enderecoInput || !cidadeInput || !estadoSelect) return;
        
        const cep = cepInput.value.replace(/\D/g, ''); // Limpa o CEP
        if (cep.length !== 8) return; 

        // Configura estados de carregamento
        enderecoInput.value = 'Buscando endereço...';
        cidadeInput.value = 'Aguarde...';
        enderecoInput.disabled = true;
        cidadeInput.disabled = true;
        estadoSelect.disabled = true;

        try {
            const url = `https://viacep.com.br/ws/${cep}/json/`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.erro) {
                alert('CEP não encontrado. Por favor, digite o endereço manualmente.');
                enderecoInput.value = '';
                cidadeInput.value = '';
                estadoSelect.value = ''; 
            } else {
                // Preenche os campos (inclui bairro no logradouro)
                enderecoInput.value = `${data.logradouro || 'Rua não informada'} - ${data.bairro || 'Bairro'}`;
                cidadeInput.value = data.localidade;
                // Preenche o campo de estado
                estadoSelect.value = data.uf; 
            }

        } catch (error) {
            console.error('Falha na requisição ViaCEP:', error);
            alert('Ocorreu um erro na busca automática de CEP.');
        } finally {
            // Reativa os campos no final
            enderecoInput.disabled = false;
            cidadeInput.disabled = false;
            estadoSelect.disabled = false;
        }
    };

    // Aciona a busca do CEP quando o campo perde o foco (evento 'blur')
    if (elements.cepInput) {
        elements.cepInput.addEventListener('blur', fetchAddressByCEP);
    }

    // =========================================
    // 4. Validação de Contribuição (No Submit)
    // =========================================

    if (elements.form) {
        elements.form.addEventListener('submit', (e) => {
            
            // Valida se pelo menos um interesse foi marcado
            const isVoluntario = elements.checkVoluntario.checked;
            const isDoador = elements.checkDoador.checked;
            
            if (!isVoluntario && !isDoador) {
                e.preventDefault();
                alert('Atenção: Você precisa selecionar pelo menos uma forma de contribuição (Voluntário ou Doador) para prosseguir.');
                elements.avisoContribuicao.classList.add('alerta--erro-ativo');
                elements.checkVoluntario.focus(); 
            } else {
                elements.avisoContribuicao.classList.remove('alerta--erro-ativo');
                
                // Simulação de redirecionamento:
                if (isDoador) {
                    e.preventDefault(); 
                    alert('Cadastro enviado! Redirecionando para a área de doação segura...');
                    // Em um projeto real, aqui ocorreria um redirecionamento (Ex: window.location.href = '/checkout-doacao.html')
                }
                
                // Se for SÓ voluntário, o formulário segue o action="#" (simulando envio)
            }
        });
    }

});