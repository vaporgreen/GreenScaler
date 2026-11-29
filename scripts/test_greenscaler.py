#!/usr/bin/env python3
"""Unit tests for the GreenScaler backend: profiles, Proton inspection, disk scanner, launch merging,
translations, download progress and the plugin's own update."""

import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "py_modules"))

from greenscaler.core import Core, apply_options, merge_launch, strip_launch
from greenscaler.profiles import (
    ProfileDB,
    classify_proton,
    list_custom_protons,
    normalize_title,
    read_proton_mapping,
)


def test_normalize_and_lookup():
    assert normalize_title("Dragon's Dogma 2") == "dragons dogma 2"
    assert normalize_title("The Blood of Dawnwalker™") == "the blood of dawnwalker"
    with tempfile.TemporaryDirectory() as tmp:
        db = ProfileDB(tmp)
        meta = db.meta()
        assert meta["count"] >= 700, f"expected >=700 wiki games, got {meta['count']}"
        assert meta["curated"] >= 20

        # Exact curated + wiki merge
        p = db.lookup("3751260", "The Blood of Dawnwalker")
        assert p is not None
        assert p["source"] == "wiki+curated"
        assert p["streamline"] is True
        assert p["env"]["PROTON_VKD3D_LOWLATENCY"] == "1"
        assert p["proxy"] == "dxgi.dll"

        # Pure wiki lookup by normalized title (non-curated)
        p2 = db.lookup("9999999", "A Quiet Place: The Road Ahead")
        assert p2 is not None
        assert p2["source"] == "wiki"
        assert p2["proxy"] == "winmm.dll"
        assert p2["linux_tested"] is True

        # Curated AppID + wiki alias
        p3 = db.lookup("2054970", "Dragon's Dogma 2")
        assert p3 is not None
        assert p3["reframework"] is True
        assert p3["ini"]["Spoofing"]["Dxgi"] == "false"


def test_proton_inspector():
    with tempfile.TemporaryDirectory() as tmp:
        cfg_dir = os.path.join(tmp, "config")
        compat_dir = os.path.join(tmp, "compatibilitytools.d")
        os.makedirs(cfg_dir)
        os.makedirs(os.path.join(compat_dir, "Proton-CachyOS Latest"))
        os.makedirs(os.path.join(compat_dir, "Proton-GE Latest"))
        open(os.path.join(compat_dir, "Proton-CachyOS Latest", "proton"), "w").close()
        open(os.path.join(compat_dir, "Proton-GE Latest", "proton"), "w").close()
        with open(os.path.join(cfg_dir, "config.vdf"), "w") as f:
            f.write('''"InstallConfigStore"
{
  "Software"
  {
    "Valve"
    {
      "Steam"
      {
        "CompatToolMapping"
        {
          "3751260" { "name" "proton_experimental" "config" "" "priority" "250" }
          "4115450" { "name" "proton-stable" "config" "" "priority" "250" }
          "3357650" { "name" "Proton-CachyOS Latest" "config" "" "priority" "250" }
        }
      }
    }
  }
}
''')
        custom = list_custom_protons([tmp])
        assert "Proton-CachyOS Latest" in custom
        assert "Proton-GE Latest" in custom
        pmap, pdef = read_proton_mapping([tmp])
        assert pmap["3751260"] == "proton_experimental"
        assert pmap["4115450"] == "proton-stable"

        c_ok = classify_proton("Proton-CachyOS Latest", custom)
        assert c_ok["fsr4_ready"] is True and c_ok["level"] == "ok"

        c_warn = classify_proton("proton-stable", custom)
        assert c_warn["fsr4_ready"] is False and c_warn["level"] == "warn"
        assert "Proton-CachyOS Latest" in c_warn["hint"]


def test_launch_and_ini_overrides():
    merged = merge_launch(
        'MANGOHUD=1 %command% -windowed',
        proxy="winmm.dll",
        dinput8=False,
        fsr4=True,
        extra_env={"PROTON_VKD3D_LOWLATENCY": "1"},
        extra_args=["-dx12"],
    )
    assert 'WINEDLLOVERRIDES="winmm=n,b"' in merged
    assert "PROTON_ENABLE_NVAPI=1" in merged
    assert "PROTON_FSR4_UPGRADE=1" in merged
    assert "PROTON_VKD3D_LOWLATENCY=1" in merged
    assert "MANGOHUD=1" in merged
    assert "-windowed" in merged and "-dx12" in merged

    stripped = strip_launch(merged, dinput8=False, prev_env=["PROTON_VKD3D_LOWLATENCY"], prev_args=["-dx12"])
    assert "PROTON_VKD3D_LOWLATENCY" not in stripped
    assert "-dx12" not in stripped
    assert "MANGOHUD=1" in stripped
    assert "-windowed" in stripped

    ini = "[Upscalers]\nDx12Upscaler=auto\n[Spoofing]\nDxgi=true\n"
    out = apply_options(ini, {"fsr4": True, "fsr4_model": "3", "fg": "1", "profile_tweaks": True},
                        extra_ini={"Spoofing": {"Dxgi": "false"}, "InitFlags": {"UseNtDllHooks": "false"}})
    assert "Dxgi=false" in out
    assert "UseNtDllHooks=false" in out
    assert "Fsr4Model=3" in out


def test_frame_generation_engines():
    """ANR, XeMFG and DLSS MFG each write their own [FrameGen] wiring, and switching back undoes the switch."""
    from greenscaler.core import ini_get, wants_mfg_unlocker, wants_streamline

    ini = ("[FrameGen]\nFGInput = auto\nFGOutput = DLSSG\nFGNvngxReplacement = auto\nDisableHudless = auto\n"
           "[XeFG]\nInterpolationCount = auto\n[DLSSG]\nOverrideInterpolationCount = auto\n"
           "[Plugins]\nLoadAsiPlugins = auto\n")
    get = lambda text, sec, key: ini_get(text, sec, key)

    # No engine in the record (installs from before the choice existed) is ANR, and FGOutput is left alone.
    anr = apply_options(ini, {"fg": "2"})
    assert get(anr, "FrameGen", "FGInput") == "nvngxfg" and get(anr, "FrameGen", "FGOutput") == "DLSSG"
    assert get(anr, "FrameGen", "FGNvngxReplacement") == "Apex Neural Rendering FG"
    assert get(anr, "DLSSG", "OverrideInterpolationCount") == "2" and get(anr, "Plugins", "LoadAsiPlugins") == "auto"

    xe = apply_options(ini, {"fg": "5", "fg_engine": "xefg"})
    assert get(xe, "FrameGen", "FGInput") == "dlssg" and get(xe, "FrameGen", "FGOutput") == "xefg"
    assert get(xe, "XeFG", "InterpolationCount") == "5" and get(xe, "DLSSG", "OverrideInterpolationCount") == "auto"
    assert get(xe, "Plugins", "LoadAsiPlugins") == "true", "XeMFG is MFG Unlocker's: the plugin has to load"
    assert get(apply_options(ini, {"fg": "1", "fg_engine": "xefg"}, dlssg_game=False), "FrameGen", "FGInput") == "upscaler"
    assert get(apply_options(ini, {"fg": "game", "fg_engine": "xefg"}), "XeFG", "InterpolationCount") == "auto"

    nv = apply_options(ini, {"fg": "3", "fg_engine": "dlssg"})
    assert get(nv, "FrameGen", "FGInput") == "dlssg" and get(nv, "FrameGen", "FGOutput") == "dlssg"
    assert get(nv, "FrameGen", "FGNvngxReplacement") == "None", "the real nvngx_dlssg, not a stand-in"
    assert get(nv, "DLSSG", "OverrideInterpolationCount") == "3"

    # XeMFG and back to ANR: the multiplier moves to the right section and the old output returns.
    back = apply_options(xe, {"fg": "1", "fg_engine": "anr"}, restore_output="DLSSG")
    assert get(back, "FrameGen", "FGOutput") == "DLSSG" and get(back, "FrameGen", "FGInput") == "nvngxfg"
    assert get(back, "XeFG", "InterpolationCount") == "auto" and get(back, "DLSSG", "OverrideInterpolationCount") == "1"

    off = apply_options(xe, {"fg": "off", "fg_engine": "xefg"})
    assert get(off, "FrameGen", "FGInput") == "nofg" and get(off, "XeFG", "InterpolationCount") == "auto"

    assert wants_mfg_unlocker({"fg": "1", "fg_engine": "xefg"}) and wants_mfg_unlocker({"fg": "1", "fg_engine": "dlssg"})
    assert not wants_mfg_unlocker({"fg": "1", "fg_engine": "anr"}) and wants_mfg_unlocker({"fg": "1", "mfg_unlocker": True})
    assert not wants_mfg_unlocker({"fg": "off", "fg_engine": "xefg"}), "frame generation off installs nothing extra"
    assert wants_streamline({"fg": "1", "fg_engine": "dlssg"}) and not wants_streamline({"fg": "1", "fg_engine": "xefg"})
    assert apply_options(ini, {"fg": "1", "fg_engine": "nonsense"}) == apply_options(ini, {"fg": "1"})


def test_disk_scan_markers():
    with tempfile.TemporaryDirectory() as tmp:
        open(os.path.join(tmp, "Game.exe"), "wb").write(b"MZ" + b"\x00" * 100)
        open(os.path.join(tmp, "nvngx_dlss.dll"), "wb").write(b"")
        open(os.path.join(tmp, "sl.interposer.dll"), "wb").write(b"")
        open(os.path.join(tmp, "sl.dlss_g.dll"), "wb").write(b"")
        open(os.path.join(tmp, "amd_fidelityfx_dx12.dll"), "wb").write(b"")
        open(os.path.join(tmp, "libxess.dll"), "wb").write(b"")
        exes, marks = Core._scan(tmp)
        assert len(exes) == 1
        assert marks["dlss"] and marks["dlssg"] and marks["streamline"] and marks["fsr"] and marks["xess"]
        assert not marks["anticheat"]


def test_i18n_catalog():
    """Every message the backend can show has en/es/ru text with the same % placeholders, in the same order."""
    import json
    import re

    from greenscaler import i18n

    root = os.path.join(os.path.dirname(__file__), "..")
    literal = re.compile(r'\bT\(("(?:[^"\\]|\\.)*")')
    keys = set()
    for rel in ("py_modules/greenscaler/core.py", "py_modules/greenscaler/profiles.py", "main.py"):
        with open(os.path.join(root, rel), encoding="utf-8") as f:
            keys.update(json.loads(m.group(1)) for m in literal.finditer(f.read()))
    assert len(keys) >= 45, f"expected the wrapped messages to be found, got {len(keys)}"
    with open(os.path.join(root, "scripts", "curated_overrides.json"), encoding="utf-8") as f:
        curated = json.load(f)["by_appid"]
    keys.update(p["note"] for p in curated.values() if p.get("note"))

    missing = sorted(k for k in keys if k not in i18n.MESSAGES)
    assert not missing, f"messages without a translation: {missing}"
    placeholders = re.compile(r"%[sd]")
    for key, texts in i18n.MESSAGES.items():
        assert len(texts) == len(i18n.LANGS) - 1, key
        for text in texts:
            assert text.strip(), key
            assert placeholders.findall(text) == placeholders.findall(key), (key, text)
            assert text.startswith(" ") == key.startswith(" ") and text.endswith(" ") == key.endswith(" "), (key, text)

    try:
        assert i18n.set_lang("pt-br") == "pt" and i18n.T("jogo %s não encontrado") == "jogo %s não encontrado"
        assert i18n.set_lang("ru") == "ru" and i18n.T("jogo %s não encontrado") % 7 == "игра 7 не найдена"
        assert i18n.set_lang("es-419") == "es" and i18n.set_lang("german") == "en"
        assert i18n.set_lang(None) == "en", "no language reported keeps the current one"
        assert i18n.T("a message nobody translated") == "a message nobody translated"
        assert classify_proton(None, [])["label"] == "Steam default"
    finally:
        i18n.set_lang("pt")


def test_download_progress():
    """The panel's progress bar reads the .part file while curl writes it, and nothing is left behind afterwards."""
    from greenscaler import core

    seen = []
    real = core._curl

    def fake_curl(args, timeout=60):
        part = args[args.index("-o") + 1]
        with open(part, "wb") as f:
            for _ in range(3):
                f.write(b"x" * 1000)
                f.flush()
                seen.append(core.progress())
        return b""

    def failing_curl(args, timeout=60):
        assert core.progress()["active"]
        raise core.GsError("network down")

    with tempfile.TemporaryDirectory() as tmp:
        dest = os.path.join(tmp, "pkg.7z")
        try:
            assert core.progress() == {"active": False}
            core._curl = fake_curl
            core.download("https://example.invalid/pkg.7z", dest, name="OptiScaler nightly", total=3000)
            assert [p["done"] for p in seen] == [1000, 2000, 3000]
            assert all(p["active"] and p["name"] == "OptiScaler nightly" and p["total"] == 3000 for p in seen)
            assert os.path.getsize(dest) == 3000 and not os.path.exists(dest + ".part")
            assert core.progress() == {"active": False}

            # Size not announced by the release: still reported, with total 0 so the bar runs without a percentage.
            seen.clear()
            core.download("https://example.invalid/pkg.7z", dest)
            assert seen[0]["total"] == 0 and seen[0]["name"] == "pkg.7z"

            core._curl = failing_curl
            try:
                core.download("https://example.invalid/pkg.7z", dest, name="ANR FG", total=10)
                raise AssertionError("a failed download must raise")
            except core.GsError:
                pass
            assert core.progress() == {"active": False}, "a failed download must not leave the bar running"
        finally:
            core._curl = real


def test_plugin_self_update():
    """The plugin finds its own newer release, and only hands Decky a zip that is the published one, for this plugin."""
    import hashlib
    import json
    import zipfile

    from greenscaler import core

    def make_zip(path, version="0.7.0", name="GreenScaler", extra=None, skip=None):
        files = {
            "GreenScaler/plugin.json": json.dumps({"name": name}),
            "GreenScaler/package.json": json.dumps({"version": version}),
            "GreenScaler/main.py": "pass\n",
            "GreenScaler/dist/index.js": "//\n",
        }
        files.update(extra or {})
        files.pop(skip, None)
        with zipfile.ZipFile(path, "w") as z:
            for member, text in files.items():
                z.writestr(member, text)
        with open(path, "rb") as f:
            return hashlib.sha256(f.read()).hexdigest()

    assert core.version_tuple("v0.10.0") > core.version_tuple("0.9.3") > core.version_tuple("garbage")

    real_http, real_curl = core.http_json, core._curl
    with tempfile.TemporaryDirectory() as tmp:
        plugin_dir = os.path.join(tmp, "plugin")
        os.makedirs(plugin_dir)
        with open(os.path.join(plugin_dir, "package.json"), "w") as f:
            json.dump({"version": "0.6.0"}, f)
        c = Core(tmp, os.path.join(tmp, "data"), plugin_dir=plugin_dir)
        assert c.plugin_info() == {"current": "0.6.0", "latest": None}

        good = os.path.join(tmp, "good.zip")
        digest = make_zip(good)
        release = {"tag_name": "v0.7.0", "assets": [{
            "name": "GreenScaler.zip", "size": os.path.getsize(good), "digest": "sha256:" + digest,
            "browser_download_url": "https://github.com/vaporgreen/GreenScaler/releases/download/v0.7.0/GreenScaler.zip"}]}
        served = {"path": good}

        def fake_curl(args, timeout=60):
            with open(served["path"], "rb") as src, open(args[args.index("-o") + 1], "wb") as dst:
                dst.write(src.read())
            return b""

        try:
            core._curl = fake_curl

            # the same version, or an older one, is not an update
            core.http_json = lambda url: dict(release, tag_name="v0.6.0")
            c.check_plugin()
            assert c.plugin_info()["latest"] is None
            try:
                c.fetch_plugin()
                raise AssertionError("nothing newer: must refuse")
            except core.GsError:
                pass

            # a release without a digest, or hosted somewhere else, is not trusted
            for broken in ({"digest": ""}, {"browser_download_url": "https://example.invalid/GreenScaler.zip"}):
                core.http_json = lambda url, b=broken: dict(release, assets=[dict(release["assets"][0], **b)])
                try:
                    c.check_plugin()
                    raise AssertionError("must refuse %r" % broken)
                except core.GsError:
                    pass

            core.http_json = lambda url: release
            c.check_plugin()
            assert c.plugin_info() == {"current": "0.6.0", "latest": "0.7.0"}
            res = c.fetch_plugin()
            assert res["ok"] and res["version"] == "0.7.0" and res["sha256"] == digest
            assert core.sha256(res["path"]) == digest

            # the bytes that arrive are not the ones published
            served["path"] = os.path.join(tmp, "tampered.zip")
            make_zip(served["path"], extra={"GreenScaler/extra.py": "import os\n"})
            try:
                c.fetch_plugin()
                raise AssertionError("a zip with another sha256 must be refused")
            except core.GsError:
                pass
            assert not os.path.exists(os.path.join(tmp, "data", "self")), "a refused zip must not stay on disk"
        finally:
            core.http_json, core._curl = real_http, real_curl

        # packages Decky must never be handed, even with a matching sha256
        cases = {
            "file outside the plugin folder": dict(extra={"OtherPlugin/main.py": "pass\n"}),
            "path climbing out": dict(extra={"GreenScaler/../evil.py": "pass\n"}),
            "another plugin's manifest": dict(name="SomethingElse"),
            "wrong version inside": dict(version="9.9.9"),
            "no frontend": dict(skip="GreenScaler/dist/index.js"),
        }
        for label, kw in cases.items():
            bad = os.path.join(tmp, "bad.zip")
            make_zip(bad, **kw)
            try:
                core.check_plugin_zip(bad, "0.7.0")
                raise AssertionError("must refuse: " + label)
            except core.GsError:
                pass
        core.check_plugin_zip(good, "0.7.0")


if __name__ == "__main__":
    test_plugin_self_update()
    test_download_progress()
    test_normalize_and_lookup()
    test_proton_inspector()
    test_launch_and_ini_overrides()
    test_frame_generation_engines()
    test_disk_scan_markers()
    test_i18n_catalog()
    print("ALL GREENSCALER TESTS PASSED!")
