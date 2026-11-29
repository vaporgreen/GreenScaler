"""Messages the backend hands to the panel, in the languages the plugin ships.

The Portuguese text in the code is the key, gettext style: `T("texto %s") % value`. A text with no entry here comes
back unchanged, so a new message still shows up (in Portuguese) until it is translated. Each entry keeps the same
% placeholders, in the same order, as its key; scripts/test_greenscaler.py checks that and that nothing is missing.
"""

LANGS = ("pt", "en", "es", "ru")

_lang = "pt"


def set_lang(code):
    """Takes what Steam reports ("pt-br", "ru", "es-419", ...). None or empty keeps the current language."""
    global _lang
    if not code:
        return _lang
    code = str(code).lower()
    for prefix in ("pt", "es", "ru"):
        if code.startswith(prefix):
            _lang = prefix
            return _lang
    _lang = "en"
    return _lang


def get_lang():
    return _lang


def T(text):
    if _lang == "pt":
        return text
    entry = MESSAGES.get(text)
    return entry[LANGS.index(_lang) - 1] if entry else text


# key (pt): (en, es, ru)
MESSAGES = {
    # ---- network, download and packages
    "tempo esgotado na conexão": (
        "the connection timed out",
        "se agotó el tiempo de conexión",
        "истекло время ожидания соединения",
    ),
    "curl não encontrado no sistema": (
        "curl was not found on the system",
        "no se encontró curl en el sistema",
        "curl не найден в системе",
    ),
    "falha de rede (curl %d): %s": (
        "network failure (curl %d): %s",
        "fallo de red (curl %d): %s",
        "сбой сети (curl %d): %s",
    ),
    "tempo esgotado ao extrair o OptiScaler": (
        "timed out while extracting OptiScaler",
        "se agotó el tiempo al extraer OptiScaler",
        "истекло время распаковки OptiScaler",
    ),
    "não foi possível extrair o .7z (7z ou bsdtar ausentes, ou arquivo inválido)": (
        "could not extract the .7z (7z or bsdtar missing, or the file is invalid)",
        "no se pudo extraer el .7z (faltan 7z o bsdtar, o el archivo no es válido)",
        "не удалось распаковать .7z (нет 7z или bsdtar, либо файл повреждён)",
    ),
    "o arquivo do OptiScaler tem um caminho ou link inesperado: ": (
        "the OptiScaler archive has an unexpected path or link: ",
        "el archivo de OptiScaler tiene una ruta o un enlace inesperado: ",
        "в архиве OptiScaler неожиданный путь или ссылка: ",
    ),
    "pacote com caminho inválido: ": (
        "package with an invalid path: ",
        "paquete con una ruta no válida: ",
        "в пакете недопустимый путь: ",
    ),
    "o nightly do OptiScaler veio sem sha256": (
        "the OptiScaler nightly came without a sha256",
        "el nightly de OptiScaler llegó sin sha256",
        "у ночной сборки OptiScaler нет sha256",
    ),
    "resposta inesperada do GitHub para o OptiScaler nightly (%s)": (
        "unexpected answer from GitHub for the OptiScaler nightly (%s)",
        "respuesta inesperada de GitHub para el nightly de OptiScaler (%s)",
        "неожиданный ответ GitHub для ночной сборки OptiScaler (%s)",
    ),
    "não foi possível consultar o release mais novo do ANR": (
        "could not look up the newest ANR release",
        "no se pudo consultar el release más reciente de ANR",
        "не удалось узнать последний релиз ANR",
    ),
    "o release %s do ANR não tem o pacote 'addon' ou o SHA256SUMS.txt": (
        "ANR release %s has no 'addon' package or no SHA256SUMS.txt",
        "el release %s de ANR no tiene el paquete 'addon' o el SHA256SUMS.txt",
        "в релизе ANR %s нет пакета 'addon' или файла SHA256SUMS.txt",
    ),
    "o OptiScaler baixado não confere com o sha256 do release": (
        "the downloaded OptiScaler does not match the release's sha256",
        "el OptiScaler descargado no coincide con el sha256 del release",
        "скачанный OptiScaler не совпадает с sha256 релиза",
    ),
    "SHA256SUMS.txt não lista ": (
        "SHA256SUMS.txt does not list ",
        "SHA256SUMS.txt no incluye ",
        "в SHA256SUMS.txt нет записи для ",
    ),
    "o add-on do ANR baixado não confere com o SHA256 publicado": (
        "the downloaded ANR add-on does not match the published SHA256",
        "el add-on de ANR descargado no coincide con el SHA256 publicado",
        "скачанное дополнение ANR не совпадает с опубликованным SHA256",
    ),
    "add-on sem nvngx_dlssg.dll: o formato do release do ANR mudou": (
        "add-on without nvngx_dlssg.dll: the ANR release format has changed",
        "add-on sin nvngx_dlssg.dll: cambió el formato del release de ANR",
        "в дополнении нет nvngx_dlssg.dll: формат релиза ANR изменился",
    ),
    "OptiScaler nightly sem OptiScaler.dll/ini na raiz: o formato do pacote mudou": (
        "OptiScaler nightly without OptiScaler.dll/ini at its root: the package format has changed",
        "OptiScaler nightly sin OptiScaler.dll/ini en la raíz: cambió el formato del paquete",
        "в корне ночной сборки OptiScaler нет OptiScaler.dll/ini: формат пакета изменился",
    ),
    "resposta inesperada do GitHub para o GreenScaler (%s)": (
        "unexpected answer from GitHub for GreenScaler (%s)",
        "respuesta inesperada de GitHub para GreenScaler (%s)",
        "неожиданный ответ GitHub для GreenScaler (%s)",
    ),
    "o release %s do GreenScaler não tem GreenScaler.zip": (
        "GreenScaler release %s has no GreenScaler.zip",
        "el release %s de GreenScaler no tiene GreenScaler.zip",
        "в релизе GreenScaler %s нет GreenScaler.zip",
    ),
    "o release %s do GreenScaler veio sem sha256": (
        "GreenScaler release %s came without a sha256",
        "el release %s de GreenScaler vino sin sha256",
        "релиз GreenScaler %s пришёл без sha256",
    ),
    "não há versão nova do GreenScaler": (
        "there is no newer GreenScaler version",
        "no hay una versión más nueva de GreenScaler",
        "новой версии GreenScaler нет",
    ),
    "o GreenScaler baixado não confere com o sha256 do release": (
        "the downloaded GreenScaler does not match the release's sha256",
        "el GreenScaler descargado no coincide con el sha256 del release",
        "скачанный GreenScaler не совпадает с sha256 релиза",
    ),
    "o pacote do GreenScaler não tem o formato esperado (%s)": (
        "the GreenScaler package is not in the expected format (%s)",
        "el paquete de GreenScaler no tiene el formato esperado (%s)",
        "пакет GreenScaler имеет неожиданный формат (%s)",
    ),
    "não há versão anterior guardada": (
        "there is no previous version stored",
        "no hay una versión anterior guardada",
        "предыдущая версия не сохранена",
    ),
    "o release %s do Streamline não tem streamline-sdk-v*.zip": (
        "Streamline release %s has no streamline-sdk-v*.zip",
        "el release %s de Streamline no tiene streamline-sdk-v*.zip",
        "в релизе Streamline %s нет streamline-sdk-v*.zip",
    ),
    "nenhuma DLL encontrada em bin/x64 dentro do pacote Streamline": (
        "no DLL found in bin/x64 inside the Streamline package",
        "no se encontró ninguna DLL en bin/x64 dentro del paquete Streamline",
        "в пакете Streamline нет DLL в bin/x64",
    ),
    "o release %s do MFG-Unlocker não tem MFGUnlocker-*.zip": (
        "MFG-Unlocker release %s has no MFGUnlocker-*.zip",
        "el release %s de MFG-Unlocker no tiene MFGUnlocker-*.zip",
        "в релизе MFG-Unlocker %s нет MFGUnlocker-*.zip",
    ),
    "o MFG-Unlocker baixado não confere com o SHA256 publicado": (
        "the downloaded MFG-Unlocker does not match the published SHA256",
        "el MFG-Unlocker descargado no coincide con el SHA256 publicado",
        "скачанный MFG-Unlocker не совпадает с опубликованным SHA256",
    ),
    "MFGUnlocker.dll não encontrado dentro de %s": (
        "MFGUnlocker.dll not found inside %s",
        "no se encontró MFGUnlocker.dll dentro de %s",
        "MFGUnlocker.dll не найден в %s",
    ),
    "MFGUnlocker.dll extraído não confere com o SHA256 publicado": (
        "the extracted MFGUnlocker.dll does not match the published SHA256",
        "el MFGUnlocker.dll extraído no coincide con el SHA256 publicado",
        "распакованный MFGUnlocker.dll не совпадает с опубликованным SHA256",
    ),
    "o nightly do REFramework não tem REFramework.zip": (
        "the REFramework nightly has no REFramework.zip",
        "el nightly de REFramework no tiene REFramework.zip",
        "в ночной сборке REFramework нет REFramework.zip",
    ),
    "REFramework.zip sem dinput8.dll": (
        "REFramework.zip without dinput8.dll",
        "REFramework.zip sin dinput8.dll",
        "в REFramework.zip нет dinput8.dll",
    ),

    # ---- install, update and removal
    "jogo %s não encontrado": (
        "game %s not found",
        "no se encontró el juego %s",
        "игра %s не найдена",
    ),
    "os pacotes ainda não foram baixados; use 'Buscar atualização'": (
        "the packages have not been downloaded yet; use 'Check for updates'",
        "los paquetes aún no se han descargado; usa 'Buscar actualización'",
        "пакеты ещё не скачаны; нажмите «Проверить обновления»",
    ),
    "feche o jogo primeiro (%s está em execução)": (
        "close the game first (%s is running)",
        "cierra el juego primero (%s está en ejecución)",
        "сначала закройте игру (%s запущен)",
    ),
    "este jogo já tem um OptiScaler que não foi instalado pelo plugin; remova-o antes": (
        "this game already has an OptiScaler the plugin did not install; remove it first",
        "este juego ya tiene un OptiScaler que no instaló el plugin; quítalo primero",
        "в этой игре уже есть OptiScaler, установленный не плагином; сначала удалите его",
    ),
    "o backup de %s da instalação anterior não confere; nada foi alterado": (
        "the backup of %s from the previous install does not match; nothing was changed",
        "la copia de %s de la instalación anterior no coincide; no se cambió nada",
        "резервная копия %s от прежней установки не совпадает; ничего не изменено",
    ),
    "o backup de %s não confere; troca de proxy cancelada": (
        "the backup of %s does not match; the proxy change was cancelled",
        "la copia de %s no coincide; se canceló el cambio de proxy",
        "резервная копия %s не совпадает; смена прокси отменена",
    ),
    "o backup de %s não confere": (
        "the backup of %s does not match",
        "la copia de %s no coincide",
        "резервная копия %s не совпадает",
    ),
    "o backup de %s não confere com o original; nada foi alterado": (
        "the backup of %s does not match the original; nothing was changed",
        "la copia de %s no coincide con el original; no se cambió nada",
        "резервная копия %s не совпадает с оригиналом; ничего не изменено",
    ),
    "proxy inválido no registro: %s": (
        "invalid proxy in the install record: %s",
        "proxy no válido en el registro: %s",
        "недопустимый прокси в записи установки: %s",
    ),
    "não há instalação nossa neste jogo": (
        "the plugin has no install in this game",
        "el plugin no tiene ninguna instalación en este juego",
        "в этой игре нет установки от плагина",
    ),
    "arquivo novo do OptiScaler ignorado: %s": (
        "new OptiScaler file skipped: %s",
        "archivo nuevo de OptiScaler omitido: %s",
        "новый файл OptiScaler пропущен: %s",
    ),
    "o Streamline SDK falhou: %s": (
        "Streamline SDK failed: %s",
        "falló el Streamline SDK: %s",
        "ошибка Streamline SDK: %s",
    ),
    "o MFG-Unlocker falhou: %s": (
        "MFG-Unlocker failed: %s",
        "falló MFG-Unlocker: %s",
        "ошибка MFG-Unlocker: %s",
    ),
    "o REFramework falhou: %s": (
        "REFramework failed: %s",
        "falló REFramework: %s",
        "ошибка REFramework: %s",
    ),
    "erro inesperado: %s": (
        "unexpected error: %s",
        "error inesperado: %s",
        "непредвиденная ошибка: %s",
    ),

    # ---- Proton inspector
    "Proton-GE ou Proton-CachyOS": (
        "Proton-GE or Proton-CachyOS",
        "Proton-GE o Proton-CachyOS",
        "Proton-GE или Proton-CachyOS",
    ),
    "Padrão do Steam": (
        "Steam default",
        "Predeterminado de Steam",
        "По умолчанию в Steam",
    ),
    " (padrão)": (
        " (default)",
        " (predeterminado)",
        " (по умолчанию)",
    ),
    "Sem Proton customizado fixado. Para FSR 4, selecione %s em Propriedades → Compatibilidade.": (
        "No custom Proton set. For FSR 4, pick %s in Properties → Compatibility.",
        "Sin un Proton personalizado fijado. Para FSR 4, elige %s en Propiedades → Compatibilidad.",
        "Свой Proton не выбран. Для FSR 4 выберите %s в «Свойства → Совместимость».",
    ),
    "Ótimo para FSR 4 e ANR FG.": (
        "Great for FSR 4 and ANR FG.",
        "Ideal para FSR 4 y ANR FG.",
        "Отлично подходит для FSR 4 и ANR FG.",
    ),
    "Experimental suporta vkd3d recente; se o FSR 4 não aparecer, teste %s.": (
        "Experimental ships a recent vkd3d; if FSR 4 does not show up, try %s.",
        "Experimental incluye un vkd3d reciente; si FSR 4 no aparece, prueba %s.",
        "В Experimental свежий vkd3d; если FSR 4 не появится, попробуйте %s.",
    ),
    "Pode não ter suporte completo ao FSR 4. Recomendado: %s.": (
        "May not fully support FSR 4. Recommended: %s.",
        "Puede que no admita FSR 4 por completo. Recomendado: %s.",
        "Может не полностью поддерживать FSR 4. Рекомендуется: %s.",
    ),
    "Compatibilidade customizada detectada.": (
        "Custom compatibility tool detected.",
        "Se detectó una herramienta de compatibilidad personalizada.",
        "Обнаружен сторонний инструмент совместимости.",
    ),

    # ---- curated profile notes (scripts/curated_overrides.json); Wiki notes are English at the source and pass through
    "Use DLSSG via Streamline e desligue o VSync no menu do jogo antes de ativar FG. "
    "PROTON_VKD3D_LOWLATENCY=1 reduz latência no vkd3d-proton.": (
        "Use DLSSG through Streamline and turn VSync off in the game menu before enabling FG. "
        "PROTON_VKD3D_LOWLATENCY=1 lowers latency in vkd3d-proton.",
        "Usa DLSSG vía Streamline y desactiva VSync en el menú del juego antes de activar FG. "
        "PROTON_VKD3D_LOWLATENCY=1 reduce la latencia en vkd3d-proton.",
        "Используйте DLSSG через Streamline и отключите VSync в меню игры перед включением FG. "
        "PROTON_VKD3D_LOWLATENCY=1 снижает задержку в vkd3d-proton.",
    ),
    "Unreal Engine 5 com DLSS/Streamline.": (
        "Unreal Engine 5 with DLSS/Streamline.",
        "Unreal Engine 5 con DLSS/Streamline.",
        "Unreal Engine 5 с DLSS/Streamline.",
    ),
    "DLSS + DLSSG via Streamline funcionam bem no Proton com FSR 4 e ANR FG.": (
        "DLSS + DLSSG through Streamline work well on Proton with FSR 4 and ANR FG.",
        "DLSS + DLSSG vía Streamline funcionan bien en Proton con FSR 4 y ANR FG.",
        "DLSS + DLSSG через Streamline хорошо работают в Proton с FSR 4 и ANR FG.",
    ),
    "RE Engine: exige REFramework (dinput8.dll) e Dxgi=false em GPUs AMD/Intel.": (
        "RE Engine: needs REFramework (dinput8.dll) and Dxgi=false on AMD/Intel GPUs.",
        "RE Engine: requiere REFramework (dinput8.dll) y Dxgi=false en GPU AMD/Intel.",
        "RE Engine: нужны REFramework (dinput8.dll) и Dxgi=false на видеокартах AMD/Intel.",
    ),
    "DLSS + DLSSG via Streamline suportados no Proton.": (
        "DLSS + DLSSG through Streamline supported on Proton.",
        "DLSS + DLSSG vía Streamline compatibles en Proton.",
        "DLSS + DLSSG через Streamline поддерживаются в Proton.",
    ),
    "UE5: inputs DLSS/XeSS funcionam com FSR 4.": (
        "UE5: DLSS/XeSS inputs work with FSR 4.",
        "UE5: los inputs DLSS/XeSS funcionan con FSR 4.",
        "UE5: входы DLSS/XeSS работают с FSR 4.",
    ),
    "UE4/DLSS + Streamline suportados no Proton.": (
        "UE4/DLSS + Streamline supported on Proton.",
        "UE4/DLSS + Streamline compatibles en Proton.",
        "UE4/DLSS + Streamline поддерживаются в Proton.",
    ),
    "RE Engine: REFramework recomendado para evitar crashes.": (
        "RE Engine: REFramework recommended to avoid crashes.",
        "RE Engine: se recomienda REFramework para evitar cierres.",
        "RE Engine: рекомендуется REFramework, чтобы избежать вылетов.",
    ),
    "RE Engine: REFramework recomendado.": (
        "RE Engine: REFramework recommended.",
        "RE Engine: se recomienda REFramework.",
        "RE Engine: рекомендуется REFramework.",
    ),
    "Use DX12 nas configurações do jogo se quiser FSR 4 via OptiScaler.": (
        "Use DX12 in the game settings if you want FSR 4 through OptiScaler.",
        "Usa DX12 en los ajustes del juego si quieres FSR 4 vía OptiScaler.",
        "Выберите DX12 в настройках игры, если нужен FSR 4 через OptiScaler.",
    ),
    "Use a versão DX12 (Next-Gen) para DLSS + Streamline FG.": (
        "Use the DX12 (Next-Gen) version for DLSS + Streamline FG.",
        "Usa la versión DX12 (Next-Gen) para DLSS + Streamline FG.",
        "Для DLSS + Streamline FG используйте версию DX12 (Next-Gen).",
    ),
    "DLSS/FSR inputs suportados.": (
        "DLSS/FSR inputs supported.",
        "Inputs DLSS/FSR compatibles.",
        "Входы DLSS/FSR поддерживаются.",
    ),
    "DLSS + DLSSG via Streamline suportados.": (
        "DLSS + DLSSG through Streamline supported.",
        "DLSS + DLSSG vía Streamline compatibles.",
        "DLSS + DLSSG через Streamline поддерживаются.",
    ),
    "UE5: DLSS/FSR/XeSS suportados com FSR 4.": (
        "UE5: DLSS/FSR/XeSS supported with FSR 4.",
        "UE5: DLSS/FSR/XeSS compatibles con FSR 4.",
        "UE5: DLSS/FSR/XeSS поддерживаются с FSR 4.",
    ),
    "UE5: DLSS + DLSSG via Streamline suportados.": (
        "UE5: DLSS + DLSSG through Streamline supported.",
        "UE5: DLSS + DLSSG vía Streamline compatibles.",
        "UE5: DLSS + DLSSG через Streamline поддерживаются.",
    ),
}
