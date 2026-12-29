# Forj

App de atividade física **offline-first** que conta os passos do dia, com visual minimalista em *liquid glass*. Android primeiro.

> **Estado atual:** primeira versão. A checagem de tipos passa, mas o app ainda não foi validado em um aparelho físico.

## Funcionalidades

- Boas-vindas no primeiro acesso, com o pedido de permissão.
- Passos do dia em um anel de progresso animado, contados mesmo com o app fechado.
- Meta diária (toque no anel) ajustável de 500 em 500 passos (padrão: 8.000; mínimo: 1.000; máximo: 40.000).
- Gráfico dos últimos 7 dias, com destaque para os dias em que a meta foi batida. Tocar num dia mostra o total dele.
- Vibração quando a meta do dia é batida com o app aberto.
- Estimativa de distância (0,75 m por passo) e de energia (0,04 kcal por passo). São médias, não consideram altura, peso ou ritmo.
- Funciona sem internet: os dados vêm do próprio aparelho e o histórico fica salvo localmente.
- Sem conta, sem servidor e sem envio de dados de saúde.

## Requisitos do aparelho

| Item | Requisito |
| --- | --- |
| Android mínimo | 8.0 (API 26) |
| Contagem sem outros apps | Android 14+ com SDK Extension 20 ou superior |
| Android 9 a 13 | Precisa do app Health Connect e de outro app que grave os passos nele (ex.: Samsung Health) |
| Android 8.x | O app instala, mas o Health Connect não está disponível |
| Permissão | Leitura de passos (`android.permission.health.READ_STEPS`) |

A contagem do sistema só começa depois que a permissão é concedida. O efeito de desfoque aparece no Android 12+; em versões anteriores os cartões ficam apenas translúcidos.

iOS ainda não é suportado: a leitura de passos usa o Health Connect, que só existe no Android.

## Stack

- Expo SDK 58, React Native 0.88, React 19 e TypeScript
- Expo Router (navegação)
- `react-native-health-connect` 5.2.0 (passos)
- `expo-sqlite` (histórico e meta)
- `expo-blur`, `expo-linear-gradient` e `react-native-svg` (visual)

A versão 6 do `react-native-health-connect` exige React Native 0.89 ou superior. Não atualize antes de o SDK do Expo acompanhar.

## Como os dados fluem

1. Ao abrir, o app mostra o que já está salvo no SQLite.
2. Em seguida lê os totais diários dos últimos 30 dias no Health Connect e atualiza o banco local.
3. Com o app aberto, repete a leitura a cada 10 segundos e sempre que ele volta ao primeiro plano.

O Health Connect é a fonte dos passos. O banco local (`forj.db`) guarda o histórico (`daily_steps`) e a meta (`settings`). Desinstalar o app apaga esse banco.

## Estrutura

```
src/
  app/          telas: início e boas-vindas (Expo Router)
  components/   fundo, cartões de vidro, anel, gráfico e painel de meta
  data/         Health Connect, SQLite e o hook useSteps
  lib/          datas e cores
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
