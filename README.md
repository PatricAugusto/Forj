# Forj

App **offline-first** de hábitos e atividade física que conta os passos do dia, com tema escuro, destaque amarelo e *liquid glass*. Android primeiro.

> **Estado atual:** primeira versão. A checagem de tipos passa, mas o app ainda não foi validado em um aparelho físico.

## Funcionalidades

**Início**
- Cartões de hábito com dias feitos na semana, percentual da meta semanal, valor de hoje e mapa de constância de 14 semanas.
- Concluir, somar quantidade, anotar e anexar foto em cada hábito.
- Busca, "Ver todos" e compartilhamento do resumo do dia.

**Hábitos**
- "Caminhada" é automática, preenchida pelos passos (meta padrão: 8.000).
- Hábitos próprios com nome, ícone, unidade, meta diária e dias por semana. Podem ser editados e excluídos.

**Lembretes**
- Aviso diário por hábito, no horário escolhido, sem internet. Toca mesmo que o hábito já esteja concluído, e o Android pode atrasar alguns minutos.

**Caminhada cronometrada**
- Sessão com tempo, passos e distância, com histórico. O tempo continua com o app fechado.

**Conquistas**
- Marcos de passos, sequência, caminhadas e metas cumpridas.

**Backup**
- Exporta e importa todos os dados em um arquivo JSON, incluindo fotos. O arquivo não é criptografado.

**Análise**
- Anel de passos, gráfico de 7 dias e estimativa de distância e calorias.
- Sequência atual, recorde e dias feitos nos últimos 30 dias por hábito.

**Outros**
- Calendário mensal para consultar e marcar dias passados.
- Perfil com foto, nome, altura e peso (usados nas estimativas, que são aproximadas).
- Boas-vindas no primeiro acesso e vibração ao bater a meta de passos com o app aberto.
- Sem conta, sem servidor e sem envio de dados.

## Requisitos do aparelho

| Item | Requisito |
| --- | --- |
| Android mínimo | 8.0 (API 26) |
| Contagem sem outros apps | Android 14+ com SDK Extension 20 ou superior |
| Android 9 a 13 | Precisa do app Health Connect e de outro app que grave os passos nele (ex.: Samsung Health) |
| Android 8.x | O app instala, mas o Health Connect não está disponível |
| Permissões | Leitura de passos (Health Connect). Opcionais: atividade física (contagem ao vivo na caminhada) e notificações (lembretes) |

A contagem do sistema só começa depois que a permissão é concedida. O efeito de desfoque aparece no Android 12+; em versões anteriores os cartões ficam apenas translúcidos.

iOS ainda não é suportado: a leitura de passos usa o Health Connect, que só existe no Android.

## Stack

- Expo SDK 58, React Native 0.88, React 19 e TypeScript
- Expo Router (navegação)
- `react-native-health-connect` 5.2.0 (passos)
- `expo-sqlite` (hábitos, registros e perfil)
- `expo-image-picker` e `expo-file-system` (fotos e backup)
- `expo-notifications` (lembretes), `expo-sensors` (caminhada) e `expo-sharing` (exportação)
- `expo-blur`, `expo-linear-gradient` e `react-native-svg` (visual)

A versão 6 do `react-native-health-connect` exige React Native 0.89 ou superior. Não atualize antes de o SDK do Expo acompanhar.

## Como os dados fluem

1. Ao abrir, o app mostra o que já está salvo no SQLite.
2. Em seguida lê os totais diários dos últimos 30 dias no Health Connect e atualiza o banco local.
3. Com o app aberto, repete a leitura a cada 10 segundos e sempre que ele volta ao primeiro plano.

O Health Connect é a fonte dos passos. O banco local (`forj.db`) guarda o histórico de passos (`daily_steps`), os hábitos (`habits`), os registros diários com nota e foto (`entries`), as caminhadas (`walks`) e o perfil (`settings`). As fotos são copiadas para a pasta do app. Desinstalar o app remove esses dados.

## Estrutura

```
src/
  app/          telas (Expo Router): abas, boas-vindas, hábito, nota, calendário, caminhada, conquistas e ajustes
  components/   fundo, cartões de vidro, cartão de hábito, mapa, anel e gráfico
  data/         DataProvider, SQLite, Health Connect e fotos
  lib/          regras dos hábitos, datas, formatação e cores
app.json        configuração do app e plugins nativos
eas.json        perfis de build
```

As pastas `android/` e `ios/` são geradas automaticamente e não são versionadas. Configurações nativas vão no `app.json`.

## Configurando uma máquina

Pré-requisitos: Node.js (desenvolvido com a versão 24), Git e uma conta Expo com acesso ao projeto.

```bash
git clone <url-do-repositorio>
cd Forj
npm install
npx eas-cli@latest login
```

Para builds na nuvem não é preciso instalar Android Studio nem JDK.

## Builds (EAS)

| Perfil | Para que serve | Comando |
| --- | --- | --- |
| `preview` | APK para instalar e testar no celular | `npx eas-cli@latest build -p android --profile preview` |
| `development` | App de desenvolvimento, com recarga ao vivo | `npx eas-cli@latest build -p android --profile development` |
| `production` | Pacote para a Play Store | `npx eas-cli@latest build -p android --profile production` |

Ao fim do build, a página do EAS mostra um link e um QR code para baixar o arquivo. No celular, autorize a instalação de apps de fontes desconhecidas.

A chave de assinatura do Android fica guardada na Expo, então builds feitos em qualquer máquina usam a mesma assinatura.

## Ícone e marca

A marca é um "F" feito dos quadrados do mapa de constância, definida em `src/lib/logo.ts`. Depois de alterá-la, rode `npm run icons` para regerar os SVGs (`assets/logo/`) e os PNGs. O ícone da tela inicial só muda com um build novo.

## Desenvolvimento

Instale o APK do perfil `development` no celular uma vez e depois rode:

```bash
npx expo start
```

O celular e o computador precisam estar na mesma rede. O Expo Go não serve, porque o app usa código nativo próprio. Gere um novo build sempre que mudar dependências nativas ou o `app.json`.

Antes de commitar:

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

Use `npx expo install <pacote>` para adicionar dependências, para manter as versões compatíveis com o SDK.

## Problemas conhecidos

- **Build local no Windows** (`npm run android` ou Gradle) falha quando o caminho do usuário ou do SDK tem espaços, ou quando o caminho do projeto é longo. Use o EAS.
- **Permissão negada várias vezes:** o Android deixa de mostrar o diálogo. O app abre as configurações do Health Connect para liberar manualmente.

## Publicação na Play Store

Apps que leem dados do Health Connect precisam preencher a declaração de apps de saúde no Play Console e ter uma política de privacidade. Reserve alguns dias para a aprovação.

## Segurança

Arquivos `.env`, chaves de assinatura, `credentials.json` e chaves de conta de serviço estão no `.gitignore` e não devem ser versionados.
