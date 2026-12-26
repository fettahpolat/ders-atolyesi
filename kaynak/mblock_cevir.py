# -*- coding: utf-8 -*-
"""mbot_data.py'deki blok yazısını gerçek mBlock 5 bloklarına çevirir (docs/MIMARI.md 6.53).

Çıktı: her program için blok ağacı: {op, f: alanlar, v: girdiler, s: içindeki bloklar}. Ağacı robot/mblock/uret.js gerçek mBlock'un
içinde kurar; oradan .mblock dosyası ve blokların görüntüsü alınır. Tanınmayan bir satır hata verir.
Kullanım: python3 mblock_cevir.py > programlar.json"""
import hashlib, json, os, re, sys

import mbot_data as M

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "robot", "deneme"))
from bloklar import RENK, agac, bol, soy  # aynı okuyucu: deneme ile blok aynı metinden çıkar

EM = "mbot2.mbot2_"
CP = "cyberpi.cyberpi_"
MC = "mcore.mcore_"
QR = "mbuild_quad_color_sensor.mbuild_quad_color_sensor_"
NOTA = {n + str(o): f for o, l in {3: (131, 147, 165, 175, 196, 220, 247), 4: (262, 294, 330, 349, 392, 440, 494), 5: (523, 587, 659, 698, 784, 880, 988)}.items() for n, f in zip("CDEFGAB", l)}
KUMANDA = {"↑": "64", "↓": "25", "←": "7", "→": "9"}
KOL = {"yukarı": "up", "aşağı": "down", "sağa": "right", "sola": "left"}
YON = {"ileri": "forward", "geri": "backward", "sağa": "turn_right", "sola": "turn_left"}
GOZ = {"çizgi": "line", "kırmızı": "red", "mavi": "blue", "yeşil": "green"}


def b(op, f=None, s=None, **v):
    return {k: x for k, x in (("op", op), ("f", f), ("v", v), ("s", s)) if x}


def renk(ad):
    return "#%02x%02x%02x" % tuple(int(x) for x in RENK[ad].split(","))


class Cevir:
    def __init__(s, robot):
        s.r, s.degisken, s.liste = robot, set(), set()

    def var(s, ad):
        s.degisken.add(ad)
        return b("data_variable", {"VARIABLE": ad})

    def deger(s, m):
        m = soy(m)
        if re.fullmatch(r"-?\d+(\.\d+)?", m): return m
        for a, op in ((" + ", "add"), (" - ", "subtract")):
            p = bol(m, a)
            if p: return b("operator_" + op, NUM1=s.deger(p[0]), NUM2=s.deger(p[1]))
        for i in range(len(m) - 1, 0, -1):  # soldan sağa işlem: en sondaki işaretten böl
            if m[i:i + 3] in (" * ", " / ") and m[:i].count("(") == m[:i].count(")"):
                return b("operator_" + ("multiply" if m[i + 1] == "*" else "divide"), NUM1=s.deger(m[:i]), NUM2=s.deger(m[i + 3:]))
        k = re.fullmatch(r"\((.+)\) ile \((.+)\) arasında rastgele sayı", m)
        if k: return b("operator_random", FROM=s.deger(k[1]), TO=s.deger(k[2]))
        if m.endswith(" mutlak değeri"): return b("operator_mathop", {"OPERATOR": "abs"}, NUM=s.deger(m[:-14]))
        sabit = {"uzaklık sensörü port 3, cm": lambda: b(MC + "detect_external_ultrasonic", {"PORT": "3"}),
                 "uzaklık sensörü 2, cm": lambda: b("cyberpi_mbuild_ultrasonic2.mbuild_ultrasonic2_get_distance"),
                 "uzaklık": lambda: b("cyberpi_mbuild_ultrasonic2.mbuild_ultrasonic2_get_distance"),
                 "çizgi sensörü port 2 değeri": lambda: b(MC + "detect_external_linefollower", {"PORT": "2"}),
                 "çizgiden sapma, -100 ile 100": lambda: b(QR + "get_off_track"),
                 "ışık sensörü": lambda: b(MC + "detect_external_light", {"PORT": "6"}),
                 "ortam ışığı": lambda: b(CP + "brightness"),
                 "zamanlayıcı": lambda: b(MC + "detect_timer" if s.r == "mbot" else CP + "timer_get"),
                 "rota uzunluğu": lambda: b("data_lengthoflist", {"LIST": "rota"}),
                 "rotanın sira. öğesi": lambda: b("data_itemoflist", {"LIST": "rota"}, INDEX=s.var("sira")),
                 "hareket mesajının değeri": lambda: b(CP + "wifi_broadcast_get_value", message="hareket"),
                 "gelen kızılötesi mesaj": lambda: b(MC + "detect_ir")}
        if m in sabit: return sabit[m]()
        return s.var(m) if m in s.adlar else m  # kalan: değişken adı ya da düz yazı

    def kosul(s, m):
        m = soy(m, "<", ">")
        for a, op in ((" veya ", "or"), (" ve ", "and")):
            p = bol(m, a)
            if p and p[0].startswith("<"): return b("operator_" + op, OPERAND1=s.kosul(p[0]), OPERAND2=s.kosul(p[1]))
        if m.endswith(" değil"): return b("operator_not", OPERAND=s.kosul(m[:-6]))
        for a, op in ((" = ", "equals"), (" < ", "lt"), (" > ", "gt")):
            p = bol(m, a)
            if p: return b("operator_" + op, OPERAND1=s.deger(p[0]), OPERAND2=s.deger(p[1]))
        if m == "kart düğmesine basıldı mı?": return b(MC + "event_board_button_pressed", {"OPTION": "0"})
        if m == "(A) düğmesi basılı mı?": return b(CP + "button_press", {"fieldMenu_1": "a"})
        k = re.fullmatch(r"kumandada \((.)\) basılı mı\?", m)
        if k: return b(MC + "event_ir_remote", {"REMOTE_KEY": KUMANDA[k[1]]})
        k = re.fullmatch(r"kol \((\w+)\) itili mi\?", m)
        if k: return b(CP + "direction_key_press", {"fieldMenu_1": KOL[k[1]]})
        k = re.fullmatch(r"L1 ve R1 \(çizgi\) durumu \((\d\d)\) m[iı]\?", m)
        if k: return b(QR + "get_sta_with_inputMenu", {"inputMenu_1": "line"}, inputMenu_2=str(int(k[1], 2)))
        goz = lambda hangi, ne: b(QR + "is_line_and_background", inputMenu_2=hangi, inputMenu_3=ne)
        if m == "L2 ve R2 aynı anda (çizgi) gördü mü?": return b("operator_and", OPERAND1=goz("L2", "line"), OPERAND2=goz("R2", "line"))
        k = re.fullmatch(r"dört renkli sensör 1: \(herhangi\) göz \((\S+)\) gördü mü\?", m)
        if k: return goz("any", GOZ[k[1]])
        raise ValueError("koşul tanınmadı: " + m)

    def dizi(s, l):
        return [s.yap(d) for d in l]

    def yap(s, d):
        tur, m, ic, dg = d
        e = lambda p: re.fullmatch(p, m)
        V = s.deger
        mb = s.r == "mbot"
        if tur == "cagir": return {"op": "procedures_call", "ad": m}
        if tur == "control":
            if m == "sürekli tekrarla": return b("control_forever", s={"SUBSTACK": s.dizi(ic)})
            if m == "durdur (bu betiği)": return b("control_stop", {"STOP_OPTION": "this script"})
            k = e(r"(.+) defa tekrarla")
            if k: return b("control_repeat", s={"SUBSTACK": s.dizi(ic)}, TIMES=V(k[1]))
            k = e(r"(<.+>) olana kadar tekrarla")
            if k: return b("control_repeat_until", s={"SUBSTACK": s.dizi(ic)}, CONDITION=s.kosul(k[1]))
            k = e(r"(<.+>) olana kadar bekle")
            if k: return b("control_wait_until", CONDITION=s.kosul(k[1]))
            k = e(r"eğer (<.+>) ise")
            if k and dg: return b("control_if_else", s={"SUBSTACK": s.dizi(ic), "SUBSTACK2": s.dizi(dg)}, CONDITION=s.kosul(k[1]))
            if k: return b("control_if", s={"SUBSTACK": s.dizi(ic)}, CONDITION=s.kosul(k[1]))
            k = e(r"(\(.+\)) saniye bekle")
            if k: return b("control_wait", DURATION=V(k[1]))
        if tur == "motion":
            if m == "dur": return b(MC + "move_stop")
            if m == "encoder motorları durdur (hepsi)": return b(EM + "encoder_motor_stop", {"fieldMenu_1": "ALL"})
            k = e(r"(ileri git|geri git|sağa dön|sola dön), güç %(\(.+?\))(?:, süre (\(.+?\)) saniye)?")
            if k and k[3]: return b(MC + {"ileri git": "forward", "geri git": "backward", "sağa dön": "turnright", "sola dön": "turnleft"}[k[1]] + "_time", POWER=V(k[2]), TIME=V(k[3]))
            if k: return b(MC + "move", {"MOVE_DIRECTION": {"ileri git": "1", "geri git": "2", "sola dön": "3", "sağa dön": "4"}[k[1]]}, POWER=V(k[2]))
            k = e(r"sol teker %(\(.+?\)), sağ teker %(\(.+?\)) güçle dönsün")
            if k: return b(MC + "move_wheel_speed", POWER_LEFT=V(k[1]), POWER_RIGHT=V(k[2]))
            k = e(r"encoder motor EM1 %(\(.+?\)), EM2 %(\(.+?\)) güçle dönsün")
            if k: return b(EM + "encoder_motor_drive_power", LEFT_POWER=V(k[1]), number_2=V(k[2]))
            k = e(r"\((\w+)\) (\(.+?\)) rpm hızla (?:(\(.+?\)) saniye )?(?:git|dön)")
            if k and k[3]: return b(EM + "move_direction_with_time", {"DIRECTION": YON[k[1]]}, POWER=V(k[2]), TIME=V(k[3]))
            if k: return b(EM + "move_direction_with_rpm", {"DIRECTION": YON[k[1]]}, POWER=V(k[2]))
            k = e(r"\((\w+)\) (\(.+?\)) cm git, bitene kadar bekle")
            if k: return b(EM + "move_straight_with_cm_and_inch", {"DIRECTION": YON[k[1]], "fieldMenu_3": "cm"}, POWER=V(k[2]))
            k = e(r"\((\w+)\) (\(.+\))° dön, bitene kadar bekle")
            # mBlock'ta iç adlar ters: "cw" sola, "ccw" sağa döner (üretilen koddan görüldü)
            if k: return b(EM + "cw_and_ccw_with_angle", {"fieldMenu_1": {"sağa": "ccw", "sola": "cw"}[k[1]]}, ANGLE=V(k[2]))
        if tur == "looks":
            k = e(r"LED \(hepsi\) rengi \[(.+)\] olsun")
            if k and mb: return b(MC + "show_led", {"LED_POSTION": "0"}, COLOR=renk(k[1]))
            if k: return b(CP + "led_show_single_with_color_2", color_1=renk(k[1]))
            if m == "LED'leri söndür (hepsi)": return b(CP + "led_off_2")
            k = e(r"ekranın ortasına (\(.+\)) yaz")
            if k: return b(CP + "display_label_show_at_somewhere_with_size", {"fieldMenu_1": "0", "fieldMenu_2": "center"}, string_2=V(k[1]), inputMenu_4="24")
        if tur == "sound":
            k = e(r"(\(.+?\)) Hz sesi (\(.+?\)) saniye çal")
            if k and mb: return b(MC + "sound_play_hz", HZ=V(k[1]), TIME=V(k[2]))
            if k: return b(CP + "play_buzzer_tone_with_time", number_1=V(k[1]), number_2=V(k[2]))
            k = e(r"\((\w+)\) notasını (\(.+?\)) vuruş çal")
            if k and mb: return b(MC + "sound_play_note", {"NOTE": str(NOTA[k[1]])}, BEAT=V(k[2]))
            if k: return b(CP + "play_music_with_tone_and_note_2", number_1=k[1], number_2=V(k[2]))
        if tur == "sensing":
            if m == "zamanlayıcıyı sıfırla": return b(MC + "reset_timer" if mb else CP + "timer_reset")
            k = e(r"\((\w+)\) mesajını kızılötesiyle gönder")
            if k: return b(MC + "send_ir", MESSAGE=k[1])
            k = e(r"\((\w+)\) mesajını (\(\w+\)) değeriyle yerel ağda yayınla")
            if k: return b(CP + "set_wifi_broadcast_with_value", message=k[1], value=V(k[2]))
        if tur == "variables":
            k = e(r"\((\w+)\) öğesini rota listesine ekle")
            if k: s.liste.add("rota"); return b("data_addtolist", {"LIST": "rota"}, ITEM=k[1])
            if m == "rota listesini boşalt": return b("data_deletealloflist", {"LIST": "rota"})
            k = e(r"(\w+), (\(.+\)) (yap|değiştir|kadar değiştir)")
            if k: s.degisken.add(k[1]); return b("data_setvariableto" if k[3] == "yap" else "data_changevariableby", {"VARIABLE": k[1]}, VALUE=V(k[2]))
        raise ValueError("blok tanınmadı: " + m)

    def bas(s, tur, m):
        """Betiğin başındaki şapka blok."""
        if tur == "myblocks": return {"op": "procedures_definition", "ad": m.split(":", 1)[1].strip()}
        if m == "mBot (mCore) başlayınca": return b(MC + "when_board_launch")
        if m == "CyberPi başlayınca": return b(CP + "when_launch")
        k = re.fullmatch(r"\((A|B)\) düğmesine basılınca", m)
        if k: return b(CP + "when_button_press", {"fieldMenu_2": k[1].lower()})
        k = re.fullmatch(r"kol \((\w+)\) itilince", m)
        if k: return b(CP + "when_direction_key_press", {"fieldMenu_2": KOL[k[1]]})
        k = re.fullmatch(r"yerel ağda \((\w+)\) mesajı gelince", m)
        if k: return b(CP + "wifi_broadcast_when_received_message", message=k[1])
        raise ValueError("başlangıç bloğu tanınmadı: " + m)

    def program(s, metin):
        s.adlar = set(re.findall(r"^\s*v (\w+), ", metin, re.M))
        betik = []
        for d in agac(M.blok(metin)):
            if d[0] in ("events", "myblocks"): betik.append([s.bas(d[0], d[1])])
            else: betik[-1].append(s.yap(d))
        return {"betik": betik, "degisken": sorted(s.degisken), "liste": sorted(s.liste)}


def ozet(metin):
    return hashlib.md5(metin.strip().encode()).hexdigest()[:10]


def programlar():
    out = []
    for n, o in M.O.items():
        for k in o["kod"]:
            for robot, dosya, metin in (("mbot", k[1][:-4], k[3]), ("mbot2", k[2][:-3], k[4])):
                try: p = Cevir(robot).program(metin)
                except ValueError as h: raise SystemExit(f"{robot} {dosya}: {h}")
                out.append({"robot": robot, "dosya": dosya, "ad": f"{n}. {k[0]}", "ozet": ozet(metin), **p})
    return out


if __name__ == "__main__":
    json.dump(programlar(), sys.stdout, ensure_ascii=False)
