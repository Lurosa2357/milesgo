# TUTORIAIS DO APP

## Tutorial — Ofertas

Cada campo exibido na oferta:

### Origem
Cidade de partida + código IATA do aeroporto. O código IATA é a sigla internacional usada para identificar aeroportos — garante que a busca seja feita no local correto, especialmente em cidades com mais de um aeroporto.

### Destino
Cidade de chegada + código IATA. Evita divergências na busca no site da cia ou do programa.

### Data de Ida e Volta
Datas disponíveis para a emissão da passagem promocional, separadas por datas de ida, datas de volta e respectivos meses.

> Por se tratar de passagens promocionais especiais, as datas representam **janelas de disponibilidade** identificadas no momento da oferta. A disponibilidade pode variar e se esgotar a qualquer momento.

### Cadastrado em
Data em que a oferta foi identificada e publicada no app. Quanto mais próxima da data atual, maiores as chances de a oferta ainda estar disponível.

### Classe
Classe do voo (Econômica, Executiva, Primeira Classe).

### Companhia
Cia aérea responsável pelo voo.

### Programa de Viagem
Programa de fidelidade utilizado para emissão. Cada programa possui regras próprias de disponibilidade, valores e resgate.

### Opções de Compra
Valor da passagem promocional **em milhas**, com valor estimado em reais apenas para comparação. O valor em reais é calculado pelo valor médio do milheiro do programa no momento da publicação — pode variar.

**Importante:**
- Valor apresentado é **por trecho** (somente ida ou somente volta).
- Para ida e volta, o total será o dobro do valor exibido.
- Taxas aeroportuárias **não estão incluídas** e podem ser cobradas separadamente.

### Observação Importante
As ofertas exibidas representam oportunidades promocionais identificadas, podendo chegar até 93% de desconto, e **não são garantias de disponibilidade**. Inventário é dinâmico.

---

## Como emitir a passagem

No app aparecem **2 opções de pagamento** para o cliente:

### Opção 1 — Pagar com Milhas
Para quem **já possui milhas suficientes** no programa de fidelidade da oferta.

**Como funciona:** ao tocar nesta opção, o cliente é redirecionado **direto para o programa de fidelidade** correspondente (Smiles, Latam Pass, TudoAzul, etc.), onde realiza a busca e a emissão por conta própria com o saldo de milhas que já possui.

**Para facilitar a emissão**, o cliente deve usar exatamente as informações exibidas no app:
- classe do voo
- datas de ida e volta
- aeroportos de origem e destino

> A disponibilidade e os valores finais são definidos pelo programa de fidelidade no momento da busca.

### Opção 2 — Pagar com Dinheiro
Para quem **não possui milhas suficientes** ou prefere pagar em dinheiro.

**Como funciona:** ao tocar nesta opção, o cliente é redirecionado para a **Fleyn** (https://www.comprarviagem.com.br/fleyn), onde finaliza a compra com:
- 💳 **Cartão de crédito** (com possibilidade de parcelamento)
- ⚡ **Pix**

A Fleyn realiza a emissão usando o banco próprio de milhas e o cliente recebe a passagem normalmente.

> Passagens estão sujeitas à disponibilidade no momento da finalização da compra.

---

## Tutorial — Alertas

Caso não encontre a oferta desejada na aba **Buscar**, cadastre um **Alerta** para que o sistema monitore e identifique a melhor oferta disponível.

Ao criar um alerta, você é notificado sempre que surgir uma passagem promocional compatível com rota e período desejados.

### Campos do alerta

#### Origem
Cidade e aeroporto de partida. Pode pesquisar pelo nome da cidade ou código IATA.

#### Destino
Cidade e aeroporto de chegada. Seleção correta garante busca mais precisa.

#### Data de Ida
Data desejada para o início da viagem (referência para a busca).

#### Data de Volta
Data desejada para o retorno (opcional, conforme tipo de viagem).

#### Botão "Ida e Volta"
- **Ativado:** busca passagens de ida e volta.
- **Desativado:** busca somente ida (campo "Data de Volta" deixa de ser obrigatório).

> O sistema considera automaticamente um intervalo de **10 dias antes e 10 dias depois** da data informada. Ex.: data de ida 15/01 → busca entre 05/01 e 25/01.

### Orientações importantes

**1. Escolha origens e destinos compatíveis**
- Aeroportos domésticos para viagens nacionais.
- Aeroportos internacionais para destinos internacionais.
- Combinações impossíveis não geram resultados.
- Se a rota não existe na prática, o alerta não será acionado.

**2. Verifique se os aeroportos estão corretos**
- Algumas cidades têm mais de um aeroporto.
- Aeroporto errado impede o sistema de encontrar ofertas.
- Use aeroportos alternativos próximos para aumentar chances.

---

## Como confirmar se os voos ainda estão ativos (uso interno)

1. Acesse o **Admin** e coloque o número da solicitação que está entre parênteses.
2. Coloca o número no Admin, arrasta a tela para o lado direito até aparecer o link.
3. Copia o link e cola em outra tela.
4. Confira as datas que o cliente quer viajar.
5. Vai no site da cia e confere a disponibilidade.
