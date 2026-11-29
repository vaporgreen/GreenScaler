// Panel text in the four languages the plugin ships. Portuguese is the source; the others must keep the same keys,
// which the `Strings` type enforces at build time. The backend has its own table (py_modules/greenscaler/i18n.py)
// for error messages and Proton hints, and is told the language on every `get_state`.

export type Lang = "pt" | "en" | "es" | "ru";

const pt = {
  locale: "pt-BR",

  fgGame: "Seguir o menu do jogo",
  fgNotchOff: "Desl.",
  fgNotchGame: "Jogo",
  modelAuto: "Automático",
  modelLite: "INT8 Lite (portáteis)",
  proxyAuto: "Automático (Wiki / Engine)",
  proxyDxgi: "dxgi.dll (DX12 padrão)",
  proxyWinmm: "winmm.dll (Vulkan / alternativo)",
  proxyVersion: "version.dll (alternativo)",
  tierPending: "Pendente",

  loadFailed: "Não foi possível carregar",
  noAnswer: "O plugin não respondeu.",
  retry: "Tentar de novo",
  failed: "Falhou",
  unknownError: "erro desconhecido",
  launchUnread:
    "Não foi possível ler as opções de inicialização atuais do jogo, então nada foi alterado. Tente de novo.",
  settingNotSaved: "A configuração não foi salva",

  downloading: "Baixando…",
  checking: "Buscando versões novas…",
  rollingBack: "Voltando à versão anterior…",
  installing: "Instalando…",
  applying: "Aplicando…",
  removing: "Removendo…",
  progressOf: (done: string, total: string) => `${done} de ${total} MB`,
  progressSome: (done: string) => `${done} MB`,

  newVersions: (pair: string) => `Novas versões: ${pair}.`,
  alreadyLatest: (pair: string) => `Já está nas mais novas (${pair}).`,
  updatedIn: (games: string) => ` Atualizado em: ${games}.`,
  skipped: (list: string) => ` Pulados: ${list}.`,
  rolledBack: (pair: string) =>
    `Voltou para ${pair}. A atualização automática fica pausada até a próxima busca manual.`,
  autoApplied: (pair: string, games: string) => `OptiScaler ${pair} aplicado em: ${games}`,
  installedToast: (opti: string, anr: string) =>
    `OptiScaler ${opti} + ANR ${anr} instalados. Opções de inicialização ajustadas.`,
  warning: (text: string) => ` Aviso: ${text}`,
  removedToast: "Removido. Arquivos originais restaurados.",
  alreadyRecommended: "O jogo já está com o perfil recomendado.",
  recommendedLoaded: (tweaks: string, button: string) =>
    `Perfil recomendado carregado${tweaks ? ` (${tweaks})` : ""}. Use “${button}” para gravar.`,

  game: "Jogo",
  noGames: "Nenhum jogo encontrado",
  noGamesDetail: "Aparecem aqui os jogos instalados nas bibliotecas da Steam que têm um executável do Windows (.exe).",
  state: "Estado",
  stInstalled: "Instalado",
  stOutdated: "Desatualizado",
  stNotInstalled: "Não instalado",
  stLegacy: "Instalação antiga",
  stLegacyDetail: (button: string) =>
    `Antiga ou feita à mão. “${button}” troca para OptiScaler nightly + ANR add-on.`,
  stForeign: "Outra origem",
  stForeignDetail: "Este jogo já tem um OptiScaler que não foi instalado pelo plugin.",
  detected: "Detectado no disco",
  noUpscaler: "Nenhum upscaler encontrado",
  wiki: "Wiki OptiScaler",
  profOk: "Compatível",
  profPartial: "Parcial",
  profBroken: "Incompatível",
  linuxTested: "Testado no Linux",
  inputs: (list: string) => `Inputs: ${list}`,
  tweaks: (list: string) => `Ajustes: ${list}`,
  loadRecommended: "Carregar perfil recomendado",
  noDlssg: "Sem DLSS Frame Generation",
  noDlssgDetail: "O ANR FG entra no lugar do DLSS-G. Neste jogo só os upscalers devem funcionar.",
  anticheat: "Anti-cheat detectado",
  anticheatDetail: "Jogos online com anti-cheat podem banir por arquivos modificados. Use por sua conta e risco.",

  options: "Opções",
  fsr4Desc: "Exige Proton-GE ou Proton-CachyOS",
  fsr4Model: "Modelo do FSR 4",
  fgEngine: "Geração de quadros",
  engineDlssg: "DLSS MFG (NVIDIA RTX)",
  engineAnrDesc: "Entra no lugar do DLSS Frame Generation do jogo. Funciona em qualquer GPU.",
  engineXefgDesc:
    "XeSS Frame Generation até 6X em AMD, Intel e NVIDIA. Instala o MFG Unlocker. Só jogos DirectX 12; sem DLSS-G no jogo, a interface pode tremer.",
  engineDlssgDesc:
    "O DLSS Multi Frame Generation da NVIDIA, em RTX 20 a 50. Instala o MFG Unlocker e o Streamline. O jogo precisa ter DLSS Frame Generation. Experimental nas RTX 30.",
  fg: "Multiplicador",
  fgDesc: "Em portáteis, acima de 2X o custo de GPU costuma não compensar",
  proxyDesc: "Automático usa a recomendação da Wiki ou detecta DX12/Vulkan",
  streamline: "Streamline SDK (DLSSG via SL)",
  streamlineDesc:
    "Baixa as DLLs NVIDIA Streamline para OptiScaler/streamline/ (ex.: Dawnwalker; desligue o VSync no jogo)",
  mfg: "MFG Unlocker (plugin ASI)",
  mfgDesc:
    "Carrega o dashdogy/MFG-Unlocker como plugin do OptiScaler: aba MFG Unlocker no menu Insert, sem trocar o gerador de quadros",
  profileTweaks: "Ajustes do perfil (Wiki / Proton)",
  refExisting: "Já existe um dinput8.dll no jogo; ele não será trocado",
  refNeeded: "Jogo RE Engine: sem ele o jogo pode fechar sozinho",
  advanced: "Avançado",
  advancedActive: (list: string) => `Ativo: ${list}`,
  advancedTweaksOff: "ajustes do perfil desligados",

  btnInstall: "Instalar",
  btnConvert: "Converter e aplicar",
  btnApply: "Aplicar alterações",
  btnUpdateGame: "Atualizar este jogo",
  btnReapply: "Reaplicar",
  foreignHint: "Remova o OptiScaler que já está na pasta do jogo para instalar por aqui.",
  dirtyHint: "Há alterações que ainda não foram gravadas no jogo.",
  btnDownload: "Baixar OptiScaler e ANR",
  downloadHint: "Os pacotes ainda não foram baixados neste aparelho (cerca de 80 MB). Depois disso é só instalar.",
  btnDiscard: "Descartar alterações",
  btnRemove: "Remover deste jogo",
  removeTitle: (game: string) => `Remover o OptiScaler de ${game}?`,
  removeDetail:
    "Os arquivos originais do jogo voltam e as opções de inicialização do GreenScaler são retiradas. Os ajustes feitos no menu do OptiScaler deste jogo são apagados.",
  removeConfirm: "Remover",
  cancel: "Cancelar",

  versions: "Versões",
  notDownloaded: "não baixado",
  wikiBase: "Base Wiki OptiScaler",
  wikiBaseCount: (games: number, curated: number) => `${games} jogos (${curated} perfis Proton curados)`,
  pinned: "Versões fixadas",
  pinnedDetail:
    "Você voltou para as versões anteriores. A atualização automática fica pausada até a próxima busca manual.",
  btnCheck: "Buscar atualização",
  lastCheck: (when: string) => `Última busca: ${when}`,
  btnRollback: "Voltar para as versões anteriores",
  pluginNew: (version: string) => `GreenScaler ${version} disponível`,
  selfHint: "O Decky pede a sua confirmação e troca o plugin. Jogos e configurações ficam como estão.",
  btnSelfUpdate: "Atualizar o plugin",
  selfDownloading: "Baixando o plugin…",
  selfManual:
    "Não foi possível abrir o instalador do Decky. Baixe o GreenScaler.zip na página de releases e instale pelo modo desenvolvedor.",
  pluginToast: (version: string) => `Versão ${version} disponível. Abra o painel para atualizar o plugin.`,
  autoUpdate: "Atualizar sozinho",
  autoUpdateDesc: "Busca o OptiScaler nightly, ANR e a base da Wiki ao iniciar e reaplica nos jogos gerenciados",
};

export type Strings = typeof pt;

const en: Strings = {
  locale: "en-US",

  fgGame: "Follow the in-game menu",
  fgNotchOff: "Off",
  fgNotchGame: "Game",
  modelAuto: "Automatic",
  modelLite: "INT8 Lite (handhelds)",
  proxyAuto: "Automatic (Wiki / engine)",
  proxyDxgi: "dxgi.dll (DX12 default)",
  proxyWinmm: "winmm.dll (Vulkan / alternative)",
  proxyVersion: "version.dll (alternative)",
  tierPending: "Pending",

  loadFailed: "Could not load",
  noAnswer: "The plugin did not respond.",
  retry: "Try again",
  failed: "Failed",
  unknownError: "unknown error",
  launchUnread: "Could not read the game's current launch options, so nothing was changed. Try again.",
  settingNotSaved: "The setting was not saved",

  downloading: "Downloading…",
  checking: "Checking for new versions…",
  rollingBack: "Going back to the previous version…",
  installing: "Installing…",
  applying: "Applying…",
  removing: "Removing…",
  progressOf: (done, total) => `${done} of ${total} MB`,
  progressSome: (done) => `${done} MB`,

  newVersions: (pair) => `New versions: ${pair}.`,
  alreadyLatest: (pair) => `Already on the latest (${pair}).`,
  updatedIn: (games) => ` Updated in: ${games}.`,
  skipped: (list) => ` Skipped: ${list}.`,
  rolledBack: (pair) => `Back on ${pair}. Automatic updates stay paused until the next manual check.`,
  autoApplied: (pair, games) => `OptiScaler ${pair} applied to: ${games}`,
  installedToast: (opti, anr) => `OptiScaler ${opti} + ANR ${anr} installed. Launch options adjusted.`,
  warning: (text) => ` Warning: ${text}`,
  removedToast: "Removed. Original files restored.",
  alreadyRecommended: "The game is already on the recommended profile.",
  recommendedLoaded: (tweaks, button) =>
    `Recommended profile loaded${tweaks ? ` (${tweaks})` : ""}. Use “${button}” to save it.`,

  game: "Game",
  noGames: "No games found",
  noGamesDetail: "Games installed in your Steam libraries that have a Windows executable (.exe) show up here.",
  state: "Status",
  stInstalled: "Installed",
  stOutdated: "Outdated",
  stNotInstalled: "Not installed",
  stLegacy: "Old install",
  stLegacyDetail: (button) => `Old or done by hand. “${button}” switches it to OptiScaler nightly + the ANR add-on.`,
  stForeign: "Other source",
  stForeignDetail: "This game already has an OptiScaler that the plugin did not install.",
  detected: "Found on disk",
  noUpscaler: "No upscaler found",
  wiki: "OptiScaler Wiki",
  profOk: "Compatible",
  profPartial: "Partial",
  profBroken: "Incompatible",
  linuxTested: "Tested on Linux",
  inputs: (list) => `Inputs: ${list}`,
  tweaks: (list) => `Tweaks: ${list}`,
  loadRecommended: "Load recommended profile",
  noDlssg: "No DLSS Frame Generation",
  noDlssgDetail: "ANR FG takes the place of DLSS-G. In this game only the upscalers should work.",
  anticheat: "Anti-cheat detected",
  anticheatDetail: "Online games with anti-cheat can ban for modified files. Use at your own risk.",

  options: "Options",
  fsr4Desc: "Needs Proton-GE or Proton-CachyOS",
  fsr4Model: "FSR 4 model",
  fgEngine: "Frame generation",
  engineDlssg: "DLSS MFG (NVIDIA RTX)",
  engineAnrDesc: "Takes the place of the game's DLSS Frame Generation. Works on any GPU.",
  engineXefgDesc:
    "XeSS Frame Generation up to 6X on AMD, Intel and NVIDIA. Installs MFG Unlocker. DirectX 12 games only; without DLSS-G in the game the interface may flicker.",
  engineDlssgDesc:
    "NVIDIA's DLSS Multi Frame Generation, on RTX 20 to 50. Installs MFG Unlocker and Streamline. The game needs DLSS Frame Generation. Experimental on RTX 30.",
  fg: "Multiplier",
  fgDesc: "On handhelds, anything above 2X usually costs more GPU time than it gives back",
  proxyDesc: "Automatic follows the Wiki recommendation or detects DX12/Vulkan",
  streamline: "Streamline SDK (DLSSG via SL)",
  streamlineDesc:
    "Downloads the NVIDIA Streamline DLLs to OptiScaler/streamline/ (e.g. Dawnwalker; turn VSync off in the game)",
  mfg: "MFG Unlocker (ASI plugin)",
  mfgDesc:
    "Loads dashdogy/MFG-Unlocker as an OptiScaler plugin: an MFG Unlocker tab in the Insert menu, without changing the frame generator",
  profileTweaks: "Profile tweaks (Wiki / Proton)",
  refExisting: "The game already has a dinput8.dll; it will not be replaced",
  refNeeded: "RE Engine game: without it the game may close on its own",
  advanced: "Advanced",
  advancedActive: (list) => `Active: ${list}`,
  advancedTweaksOff: "profile tweaks off",

  btnInstall: "Install",
  btnConvert: "Convert and apply",
  btnApply: "Apply changes",
  btnUpdateGame: "Update this game",
  btnReapply: "Reapply",
  foreignHint: "Remove the OptiScaler already in the game folder to install from here.",
  dirtyHint: "There are changes not yet written to the game.",
  btnDownload: "Download OptiScaler and ANR",
  downloadHint: "The packages are not on this device yet (about 80 MB). After that you can install.",
  btnDiscard: "Discard changes",
  btnRemove: "Remove from this game",
  removeTitle: (game) => `Remove OptiScaler from ${game}?`,
  removeDetail:
    "The game's original files come back and GreenScaler's launch options are taken out. Tweaks made in this game's OptiScaler menu are deleted.",
  removeConfirm: "Remove",
  cancel: "Cancel",

  versions: "Versions",
  notDownloaded: "not downloaded",
  wikiBase: "OptiScaler Wiki database",
  wikiBaseCount: (games, curated) => `${games} games (${curated} curated Proton profiles)`,
  pinned: "Versions pinned",
  pinnedDetail: "You went back to the previous versions. Automatic updates stay paused until the next manual check.",
  btnCheck: "Check for updates",
  lastCheck: (when) => `Last check: ${when}`,
  btnRollback: "Go back to the previous versions",
  pluginNew: (version) => `GreenScaler ${version} is available`,
  selfHint: "Decky asks you to confirm and swaps the plugin. Games and settings stay as they are.",
  btnSelfUpdate: "Update the plugin",
  selfDownloading: "Downloading the plugin…",
  selfManual:
    "Could not open Decky's installer. Download GreenScaler.zip from the releases page and install it from developer mode.",
  pluginToast: (version) => `Version ${version} is available. Open the panel to update the plugin.`,
  autoUpdate: "Update automatically",
  autoUpdateDesc:
    "Checks OptiScaler nightly, ANR and the Wiki database at startup and reapplies them to managed games",
};

const es: Strings = {
  locale: "es-ES",

  fgGame: "Seguir el menú del juego",
  fgNotchOff: "Des.",
  fgNotchGame: "Juego",
  modelAuto: "Automático",
  modelLite: "INT8 Lite (portátiles)",
  proxyAuto: "Automático (Wiki / motor)",
  proxyDxgi: "dxgi.dll (DX12 predeterminado)",
  proxyWinmm: "winmm.dll (Vulkan / alternativo)",
  proxyVersion: "version.dll (alternativo)",
  tierPending: "Pendiente",

  loadFailed: "No se pudo cargar",
  noAnswer: "El plugin no respondió.",
  retry: "Reintentar",
  failed: "Falló",
  unknownError: "error desconocido",
  launchUnread:
    "No se pudieron leer las opciones de lanzamiento actuales del juego, así que no se cambió nada. Inténtalo de nuevo.",
  settingNotSaved: "El ajuste no se guardó",

  downloading: "Descargando…",
  checking: "Buscando versiones nuevas…",
  rollingBack: "Volviendo a la versión anterior…",
  installing: "Instalando…",
  applying: "Aplicando…",
  removing: "Quitando…",
  progressOf: (done, total) => `${done} de ${total} MB`,
  progressSome: (done) => `${done} MB`,

  newVersions: (pair) => `Versiones nuevas: ${pair}.`,
  alreadyLatest: (pair) => `Ya tienes las más recientes (${pair}).`,
  updatedIn: (games) => ` Actualizado en: ${games}.`,
  skipped: (list) => ` Omitidos: ${list}.`,
  rolledBack: (pair) =>
    `Se volvió a ${pair}. La actualización automática queda en pausa hasta la próxima búsqueda manual.`,
  autoApplied: (pair, games) => `OptiScaler ${pair} aplicado en: ${games}`,
  installedToast: (opti, anr) => `OptiScaler ${opti} + ANR ${anr} instalados. Opciones de lanzamiento ajustadas.`,
  warning: (text) => ` Aviso: ${text}`,
  removedToast: "Quitado. Archivos originales restaurados.",
  alreadyRecommended: "El juego ya usa el perfil recomendado.",
  recommendedLoaded: (tweaks, button) =>
    `Perfil recomendado cargado${tweaks ? ` (${tweaks})` : ""}. Usa «${button}» para guardarlo.`,

  game: "Juego",
  noGames: "No se encontró ningún juego",
  noGamesDetail:
    "Aquí aparecen los juegos instalados en tus bibliotecas de Steam que tienen un ejecutable de Windows (.exe).",
  state: "Estado",
  stInstalled: "Instalado",
  stOutdated: "Desactualizado",
  stNotInstalled: "No instalado",
  stLegacy: "Instalación antigua",
  stLegacyDetail: (button) => `Antigua o hecha a mano. «${button}» la cambia a OptiScaler nightly + el add-on de ANR.`,
  stForeign: "Otro origen",
  stForeignDetail: "Este juego ya tiene un OptiScaler que no instaló el plugin.",
  detected: "Detectado en disco",
  noUpscaler: "No se encontró ningún upscaler",
  wiki: "Wiki de OptiScaler",
  profOk: "Compatible",
  profPartial: "Parcial",
  profBroken: "Incompatible",
  linuxTested: "Probado en Linux",
  inputs: (list) => `Inputs: ${list}`,
  tweaks: (list) => `Ajustes: ${list}`,
  loadRecommended: "Cargar perfil recomendado",
  noDlssg: "Sin DLSS Frame Generation",
  noDlssgDetail: "ANR FG ocupa el lugar de DLSS-G. En este juego solo deberían funcionar los upscalers.",
  anticheat: "Anti-cheat detectado",
  anticheatDetail:
    "Los juegos en línea con anti-cheat pueden banear por archivos modificados. Úsalo bajo tu propia responsabilidad.",

  options: "Opciones",
  fsr4Desc: "Requiere Proton-GE o Proton-CachyOS",
  fsr4Model: "Modelo de FSR 4",
  fgEngine: "Generación de fotogramas",
  engineDlssg: "DLSS MFG (NVIDIA RTX)",
  engineAnrDesc: "Ocupa el lugar del DLSS Frame Generation del juego. Funciona en cualquier GPU.",
  engineXefgDesc:
    "XeSS Frame Generation hasta 6X en AMD, Intel y NVIDIA. Instala MFG Unlocker. Solo juegos DirectX 12; sin DLSS-G en el juego, la interfaz puede parpadear.",
  engineDlssgDesc:
    "El DLSS Multi Frame Generation de NVIDIA, en RTX 20 a 50. Instala MFG Unlocker y Streamline. El juego necesita DLSS Frame Generation. Experimental en RTX 30.",
  fg: "Multiplicador",
  fgDesc: "En portátiles, por encima de 2X el coste de GPU no suele compensar",
  proxyDesc: "Automático usa la recomendación de la Wiki o detecta DX12/Vulkan",
  streamline: "Streamline SDK (DLSSG vía SL)",
  streamlineDesc:
    "Descarga las DLL de NVIDIA Streamline en OptiScaler/streamline/ (p. ej. Dawnwalker; desactiva VSync en el juego)",
  mfg: "MFG Unlocker (plugin ASI)",
  mfgDesc:
    "Carga dashdogy/MFG-Unlocker como plugin de OptiScaler: pestaña MFG Unlocker en el menú Insert, sin cambiar el generador de fotogramas",
  profileTweaks: "Ajustes del perfil (Wiki / Proton)",
  refExisting: "El juego ya tiene un dinput8.dll; no se reemplazará",
  refNeeded: "Juego RE Engine: sin él el juego puede cerrarse solo",
  advanced: "Avanzado",
  advancedActive: (list) => `Activo: ${list}`,
  advancedTweaksOff: "ajustes del perfil desactivados",

  btnInstall: "Instalar",
  btnConvert: "Convertir y aplicar",
  btnApply: "Aplicar cambios",
  btnUpdateGame: "Actualizar este juego",
  btnReapply: "Volver a aplicar",
  foreignHint: "Quita el OptiScaler que ya está en la carpeta del juego para instalar desde aquí.",
  dirtyHint: "Hay cambios que todavía no se han guardado en el juego.",
  btnDownload: "Descargar OptiScaler y ANR",
  downloadHint: "Los paquetes aún no están en este dispositivo (unos 80 MB). Después ya puedes instalar.",
  btnDiscard: "Descartar cambios",
  btnRemove: "Quitar de este juego",
  removeTitle: (game) => `¿Quitar OptiScaler de ${game}?`,
  removeDetail:
    "Vuelven los archivos originales del juego y se quitan las opciones de lanzamiento de GreenScaler. Los ajustes hechos en el menú de OptiScaler de este juego se borran.",
  removeConfirm: "Quitar",
  cancel: "Cancelar",

  versions: "Versiones",
  notDownloaded: "sin descargar",
  wikiBase: "Base de la Wiki de OptiScaler",
  wikiBaseCount: (games, curated) => `${games} juegos (${curated} perfiles de Proton curados)`,
  pinned: "Versiones fijadas",
  pinnedDetail:
    "Volviste a las versiones anteriores. La actualización automática queda en pausa hasta la próxima búsqueda manual.",
  btnCheck: "Buscar actualización",
  lastCheck: (when) => `Última búsqueda: ${when}`,
  btnRollback: "Volver a las versiones anteriores",
  pluginNew: (version) => `GreenScaler ${version} disponible`,
  selfHint: "Decky te pide confirmación y cambia el plugin. Los juegos y los ajustes quedan como están.",
  btnSelfUpdate: "Actualizar el plugin",
  selfDownloading: "Descargando el plugin…",
  selfManual:
    "No se pudo abrir el instalador de Decky. Descarga GreenScaler.zip desde la página de releases e instálalo desde el modo desarrollador.",
  pluginToast: (version) => `Versión ${version} disponible. Abre el panel para actualizar el plugin.`,
  autoUpdate: "Actualizar automáticamente",
  autoUpdateDesc:
    "Busca OptiScaler nightly, ANR y la base de la Wiki al iniciar y los vuelve a aplicar en los juegos gestionados",
};

const ru: Strings = {
  locale: "ru-RU",

  fgGame: "Как в меню игры",
  fgNotchOff: "Выкл",
  fgNotchGame: "Игра",
  modelAuto: "Автоматически",
  modelLite: "INT8 Lite (портативные)",
  proxyAuto: "Авто (Wiki / движок)",
  proxyDxgi: "dxgi.dll (DX12, стандарт)",
  proxyWinmm: "winmm.dll (Vulkan / запасной)",
  proxyVersion: "version.dll (запасной)",
  tierPending: "Нет оценки",

  loadFailed: "Не удалось загрузить",
  noAnswer: "Плагин не ответил.",
  retry: "Повторить",
  failed: "Ошибка",
  unknownError: "неизвестная ошибка",
  launchUnread:
    "Не удалось прочитать текущие параметры запуска игры, поэтому ничего не изменено. Попробуйте ещё раз.",
  settingNotSaved: "Настройка не сохранена",

  downloading: "Загрузка…",
  checking: "Поиск новых версий…",
  rollingBack: "Возврат к предыдущей версии…",
  installing: "Установка…",
  applying: "Применение…",
  removing: "Удаление…",
  progressOf: (done, total) => `${done} из ${total} МБ`,
  progressSome: (done) => `${done} МБ`,

  newVersions: (pair) => `Новые версии: ${pair}.`,
  alreadyLatest: (pair) => `Уже установлены последние версии (${pair}).`,
  updatedIn: (games) => ` Обновлено в играх: ${games}.`,
  skipped: (list) => ` Пропущено: ${list}.`,
  rolledBack: (pair) =>
    `Возвращены версии ${pair}. Автообновление приостановлено до следующей ручной проверки.`,
  autoApplied: (pair, games) => `OptiScaler ${pair} применён в играх: ${games}`,
  installedToast: (opti, anr) => `OptiScaler ${opti} + ANR ${anr} установлены. Параметры запуска обновлены.`,
  warning: (text) => ` Предупреждение: ${text}`,
  removedToast: "Удалено. Исходные файлы восстановлены.",
  alreadyRecommended: "В игре уже используется рекомендуемый профиль.",
  recommendedLoaded: (tweaks, button) =>
    `Рекомендуемый профиль загружен${tweaks ? ` (${tweaks})` : ""}. Нажмите «${button}», чтобы сохранить.`,

  game: "Игра",
  noGames: "Игры не найдены",
  noGamesDetail: "Здесь появляются игры из библиотек Steam, у которых есть исполняемый файл Windows (.exe).",
  state: "Состояние",
  stInstalled: "Установлено",
  stOutdated: "Устарело",
  stNotInstalled: "Не установлено",
  stLegacy: "Старая установка",
  stLegacyDetail: (button) =>
    `Старая или сделанная вручную. «${button}» переведёт её на OptiScaler nightly + дополнение ANR.`,
  stForeign: "Сторонняя установка",
  stForeignDetail: "В этой игре уже есть OptiScaler, установленный не этим плагином.",
  detected: "Найдено на диске",
  noUpscaler: "Апскейлеры не найдены",
  wiki: "Wiki OptiScaler",
  profOk: "Совместима",
  profPartial: "Частично",
  profBroken: "Несовместима",
  linuxTested: "Проверено на Linux",
  inputs: (list) => `Входы: ${list}`,
  tweaks: (list) => `Настройки: ${list}`,
  loadRecommended: "Загрузить рекомендуемый профиль",
  noDlssg: "Нет DLSS Frame Generation",
  noDlssgDetail: "ANR FG подменяет DLSS-G. В этой игре должны работать только апскейлеры.",
  anticheat: "Обнаружен античит",
  anticheatDetail:
    "В онлайн-играх с античитом за изменённые файлы могут забанить. Используйте на свой страх и риск.",

  options: "Параметры",
  fsr4Desc: "Нужен Proton-GE или Proton-CachyOS",
  fsr4Model: "Модель FSR 4",
  fgEngine: "Генерация кадров",
  engineDlssg: "DLSS MFG (NVIDIA RTX)",
  engineAnrDesc: "Подменяет DLSS Frame Generation игры. Работает на любой видеокарте.",
  engineXefgDesc:
    "XeSS Frame Generation до 6X на AMD, Intel и NVIDIA. Устанавливает MFG Unlocker. Только игры на DirectX 12; без DLSS-G в игре интерфейс может мерцать.",
  engineDlssgDesc:
    "DLSS Multi Frame Generation от NVIDIA, на RTX 20–50. Устанавливает MFG Unlocker и Streamline. В игре должен быть DLSS Frame Generation. На RTX 30 экспериментально.",
  fg: "Множитель",
  fgDesc: "На портативных устройствах выше 2X нагрузка на GPU обычно себя не оправдывает",
  proxyDesc: "Автоматически: по рекомендации Wiki или по определению DX12/Vulkan",
  streamline: "Streamline SDK (DLSSG через SL)",
  streamlineDesc:
    "Загружает DLL NVIDIA Streamline в OptiScaler/streamline/ (например, Dawnwalker; отключите VSync в игре)",
  mfg: "MFG Unlocker (плагин ASI)",
  mfgDesc:
    "Загружает dashdogy/MFG-Unlocker как плагин OptiScaler: вкладка MFG Unlocker в меню по Insert, генератор кадров не меняется",
  profileTweaks: "Настройки профиля (Wiki / Proton)",
  refExisting: "В игре уже есть dinput8.dll; он не будет заменён",
  refNeeded: "Игра на RE Engine: без него игра может вылетать",
  advanced: "Дополнительно",
  advancedActive: (list) => `Включено: ${list}`,
  advancedTweaksOff: "настройки профиля отключены",

  btnInstall: "Установить",
  btnConvert: "Преобразовать и применить",
  btnApply: "Применить изменения",
  btnUpdateGame: "Обновить в этой игре",
  btnReapply: "Применить заново",
  foreignHint: "Удалите OptiScaler из папки игры, чтобы установить его отсюда.",
  dirtyHint: "Есть изменения, которые ещё не записаны в игру.",
  btnDownload: "Скачать OptiScaler и ANR",
  downloadHint: "Пакеты ещё не скачаны на это устройство (около 80 МБ). После этого можно устанавливать.",
  btnDiscard: "Отменить изменения",
  btnRemove: "Удалить из этой игры",
  removeTitle: (game) => `Удалить OptiScaler из игры ${game}?`,
  removeDetail:
    "Исходные файлы игры будут восстановлены, а параметры запуска GreenScaler убраны. Настройки, сделанные в меню OptiScaler этой игры, будут удалены.",
  removeConfirm: "Удалить",
  cancel: "Отмена",

  versions: "Версии",
  notDownloaded: "не скачано",
  wikiBase: "База Wiki OptiScaler",
  wikiBaseCount: (games, curated) => `Игр: ${games} (отобранных профилей Proton: ${curated})`,
  pinned: "Версии закреплены",
  pinnedDetail:
    "Вы вернулись к предыдущим версиям. Автообновление приостановлено до следующей ручной проверки.",
  btnCheck: "Проверить обновления",
  lastCheck: (when) => `Последняя проверка: ${when}`,
  btnRollback: "Вернуть предыдущие версии",
  pluginNew: (version) => `Доступен GreenScaler ${version}`,
  selfHint: "Decky попросит подтверждение и заменит плагин. Игры и настройки останутся как есть.",
  btnSelfUpdate: "Обновить плагин",
  selfDownloading: "Загрузка плагина…",
  selfManual:
    "Не удалось открыть установщик Decky. Скачайте GreenScaler.zip со страницы релизов и установите его из режима разработчика.",
  pluginToast: (version) => `Доступна версия ${version}. Откройте панель, чтобы обновить плагин.`,
  autoUpdate: "Обновлять автоматически",
  autoUpdateDesc:
    "При запуске проверяет OptiScaler nightly, ANR и базу Wiki и заново применяет их в управляемых играх",
};

const TABLES: Record<Lang, Strings> = { pt, en, es, ru };

// Steam's own interface language decides; anything outside the four falls back to English.
export function detectLang(): Lang {
  let code = "";
  try {
    code = String((window as any).LocalizationManager?.m_rgLocalesToUse?.[0] ?? "");
  } catch {
    // Steam's internals moved: the browser language below still answers
  }
  code = (code || navigator.language || "en").toLowerCase();
  if (code.startsWith("pt")) return "pt";
  if (code.startsWith("es")) return "es";
  if (code.startsWith("ru")) return "ru";
  return "en";
}

let current: Lang | null = null;

export function lang(): Lang {
  return (current ??= detectLang());
}

export function strings(): Strings {
  return TABLES[lang()];
}
