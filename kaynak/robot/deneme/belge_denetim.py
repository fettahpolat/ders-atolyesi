"""mBot2 kodlarında kullanılan her cyberpi işlevi Makeblock'un yayımladığı Python belgesinde var mı? (yalnız ad denetimi)

Liste 2026-12-26'da belgelerden okundu: CyberPi (education.makeblock.com/?p=62988), mBot2 (?p=63773), mBuild (?p=63819)."""
import ast, glob, os, sys

BELGE = set("""audio.play audio.play_music audio.play_drum audio.play_tone audio.set_vol audio.stop led.on led.show led.move led.off led.set_bri
display.show_label display.clear console.print console.println controller.is_press controller.get_count controller.reset_count get_bri get_loudness
timer.get timer.reset wifi.connect wifi.is_connect wifi_broadcast.set wifi_broadcast.get event.start event.is_press event.wifi_broadcast
get_yaw reset_yaw get_battery mbot2.forward mbot2.backward mbot2.turn_left mbot2.turn_right mbot2.straight mbot2.turn mbot2.drive_power mbot2.drive_speed
mbot2.EM_stop mbot2.EM_get_angle mbot2.EM_reset_angle ultrasonic2.get quad_rgb_sensor.is_line quad_rgb_sensor.is_background quad_rgb_sensor.is_color
quad_rgb_sensor.get_offset_track quad_rgb_sensor.get_gray quad_rgb_sensor.get_light""".split())
IZINLI = {"cyberpi", "time", "random"}


def ad(n):
    if isinstance(n, ast.Name): return n.id
    if isinstance(n, ast.Attribute):
        u = ad(n.value); return u and u + "." + n.attr


kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mbot2")
kusur, kullanilan = [], set()
for f in sorted(glob.glob(os.path.join(kok, "*.py"))):
    agac = ast.parse(open(f, encoding="utf-8").read())
    for n in ast.walk(agac):
        if isinstance(n, ast.Import): kusur += [f"{f}: {a.name}" for a in n.names if a.name not in IZINLI]
        if isinstance(n, ast.Call):
            a = ad(n.func)
            if a and a.startswith("cyberpi."):
                kullanilan.add(a[8:])
                if a[8:] not in BELGE: kusur.append(f"{os.path.basename(f)}:{n.lineno} {a} belgede yok")
print(f"{len(kullanilan)} ayrı işlev kullanıldı:", ", ".join(sorted(kullanilan)))
print("\n".join(kusur) or "Hepsi belgede var.")
sys.exit(bool(kusur))
