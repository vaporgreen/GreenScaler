<div align="center">

<img src="docs/logo.png" alt="GreenScaler" width="230" />

# GreenScaler

**Plugin do Decky Loader para SteamOS & Linux (Steam Deck, Legion Go, Bazzite, CachyOS) que instala e atualiza OptiScaler nightly + ANR FG + Streamline + MFG Unlocker + REFramework com FSR 4 por padrão.**

[English](README.md) | **Português (Brasil)** | [O que faz](#o-que-faz) | [Instalação](#instalação-decky-loader) | [Requisitos](#requisitos) | [Build](#build-a-partir-do-código-fonte) | [Releases](https://github.com/vaporgreen/GreenScaler/releases/latest)

<br />

[![Última Release](https://img.shields.io/github/v/release/vaporgreen/GreenScaler?style=flat-square&color=4caf50&label=release)](https://github.com/vaporgreen/GreenScaler/releases/latest)
[![Downloads Totais](https://img.shields.io/github/downloads/vaporgreen/GreenScaler/total?style=flat-square&color=2e7d32&label=downloads)](https://github.com/vaporgreen/GreenScaler/releases)
[![Sincronização de Perfis](https://img.shields.io/github/actions/workflow/status/vaporgreen/GreenScaler/sync-profiles.yml?style=flat-square&label=OptiScaler%20Profiles%20DB)](https://github.com/vaporgreen/GreenScaler/actions/workflows/sync-profiles.yml)
[![Estrelas no GitHub](https://img.shields.io/github/stars/vaporgreen/GreenScaler?style=flat-square&color=81c784)](https://github.com/vaporgreen/GreenScaler/stargazers)
![Plataforma](https://img.shields.io/badge/platform-SteamOS%20%7C%20Decky%20Loader-1a2416?style=flat-square)

</div>

> **O plugin não redistribui nada.** Ele baixa os lançamentos oficiais sob demanda e valida os checksums SHA-256 antes de alterar qualquer arquivo do jogo:
> - [optiscaler/OptiScaler-nightly](https://github.com/optiscaler/OptiScaler-nightly/releases) (`.7z`, conferido com o SHA-256 do release)
> - [apex-compute/ANR](https://github.com/apex-compute/ANR/releases) (`anr-fg-*-addon.zip`, conferido com `SHA256SUMS.txt`)
> - [NVIDIA-RTX/Streamline](https://github.com/NVIDIA-RTX/Streamline/releases) (port Linux do `Streamlined_fetcher_windows.bat` -> `OptiScaler/streamline/*.dll`)
> - [dashdogy/MFG-Unlocker](https://github.com/dashdogy/MFG-Unlocker/releases) (`MFGUnlocker.dll` conferido com `SHA256SUMS.txt` -> `OptiScaler/plugins/MFGUnlocker.asi` + `[Plugins] LoadAsiPlugins=true`)
> - [praydog/REFramework-nightly](https://github.com/praydog/REFramework-nightly/releases) (detectado automaticamente para jogos RE Engine da Capcom, tecla trocada para `Delete`)

## O que faz

- **Base da Wiki oficial do OptiScaler + Perfis Proton (`715+` jogos):** sincronizada automaticamente a partir de [optiscaler/OptiScaler.wiki](https://github.com/optiscaler/OptiScaler/wiki/Compatibility-List) + perfis curados por AppID (SteamOS/Linux), com botão **Carregar perfil recomendado** (proxy DLL, Streamline, ajustes de `OptiScaler.ini` e flags de Proton como `PROTON_VKD3D_LOWLATENCY=1` / `-dx12`).
- **Inspetor de Proton + ProtonDB:** lê qual Proton está selecionado no jogo (`config.vdf` + `compatibilitytools.d/`), avisa se o Proton não for ideal para FSR 4 (sugerindo seus `Proton-CachyOS` / `Proton-GE` já instalados) e exibe o selo do **ProtonDB** (com cache local).
- **Detecção automática no disco:** escaneia todas as bibliotecas Steam (inclusive plugins de Unreal Engine 4/5), seleciona o jogo aberto/em foco e detecta **DLSS, DLSS-G, Streamline, FSR, XeSS, Anti-Cheat e RE Engine**.
- **Instalação limpa com backup, troca de proxy e rollback:** instala o OptiScaler como `dxgi.dll`, `winmm.dll` ou `version.dll` (automático via Wiki/Engine ou manual pelo QAM), faz backup verificado por SHA-256 dos originais e restaura tudo ao remover.
- **Preserva suas opções de inicialização:** mescla `WINEDLLOVERRIDES`, `PROTON_ENABLE_NVAPI=1` e `PROTON_FSR4_UPGRADE=1` **sem apagar** o que você já usa (`--steamless`, `PROTON_VKD3D_LOWLATENCY=1`, etc.).
- **Padrões para portáteis:** em aparelhos com bateria (Steam Deck / Legion Go / ROG Ally), define automaticamente **FG 2X** e **FSR 4 INT8 Lite (`Fsr4Model=3`)**.
- **Streamline SDK (DLSSG via SL):** toggle com 1 clique para jogos que usam DLSS Frame Generation via Streamline (ex.: *The Blood of Dawnwalker*).
- **Três motores de geração de quadros:** **Apex (ANR FG)** no lugar do DLSS-G do jogo (padrão, qualquer GPU), **XeMFG** até 6X em AMD/Intel/NVIDIA, ou o **DLSS MFG** da própria NVIDIA em RTX 20 a 50. Os dois últimos rodam pelo [`dashdogy/MFG-Unlocker`](https://github.com/dashdogy/MFG-Unlocker), instalado como plugin do OptiScaler (`OptiScaler/plugins/MFGUnlocker.asi`) quando você escolhe um deles, já com os ajustes de `[FrameGen]` gravados. XeMFG e DLSS MFG seguem a documentação do MFG Unlocker e ainda não foram testados num jogo rodando.
- **Quatro idiomas:** o painel, as mensagens de erro e as dicas de Proton seguem o idioma da interface da Steam: **Português (Brasil), English, Español e Русский** (qualquer outro cai no inglês).
- **Atualização automática e retorno de versão:** busca versões novas no máximo a cada 6 horas, guarda o par anterior em cache e permite voltar com 1 clique.
- **Atualiza a si mesmo:** quando sai uma versão nova do GreenScaler, o painel avisa e oferece **Atualizar o plugin**. O zip é baixado e conferido com o SHA-256 do release, e então entregue ao instalador do próprio Decky, que pede a sua confirmação. Jogos, configurações e pacotes já baixados ficam como estão.

## Instalação (Decky Loader)

1. Baixe **`GreenScaler.zip`** na [última release](https://github.com/vaporgreen/GreenScaler/releases/latest).
2. No Modo Jogo do SteamOS, vá em **Decky Loader → Configurações → Desenvolvedor → Instalar plugin a partir de um ZIP** e selecione `GreenScaler.zip`.
3. Abra o **GreenScaler** no menu `...` (QAM), escolha o jogo, use **Baixar OptiScaler e ANR** uma vez (cerca de 80 MB) e depois **Instalar**.

A partir da 0.6.0, as versões seguintes chegam pelo botão **Atualizar o plugin** do painel; o ZIP só é necessário na primeira vez.

## Requisitos

- **Proton-GE** ou **Proton-CachyOS** (ou Proton 10/11 com suporte a FSR 4) para `PROTON_FSR4_UPGRADE=1`.
- `7z` ou `bsdtar` no sistema (já vem no SteamOS).

## Compilar a partir do código-fonte

```sh
npm install
npm run build              # gera dist/index.js
python3 scripts/package.py # gera out/GreenScaler.zip + SHA256SUMS.txt
```

Os releases são feitos pelo CI: enviar uma tag `vX.Y.Z` igual à versão do `package.json` roda os testes e publica o zip.

Testar o backend Python sem o Decky:

```sh
PYTHONPATH=py_modules python3 -m greenscaler.core list
```

## Créditos

- **OptiScaler** — [optiscaler/OptiScaler](https://github.com/optiscaler/OptiScaler)
- **ANR FG** — [apex-compute/ANR](https://github.com/apex-compute/ANR)
- **MFG Unlocker** — [dashdogy/MFG-Unlocker](https://github.com/dashdogy/MFG-Unlocker)
- **Streamline SDK** — [NVIDIA-RTX/Streamline](https://github.com/NVIDIA-RTX/Streamline)
- **REFramework** — [praydog/REFramework](https://github.com/praydog/REFramework)
