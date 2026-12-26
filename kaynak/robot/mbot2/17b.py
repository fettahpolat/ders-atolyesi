import cyberpi

HIZ = 50


@cyberpi.event.start
def basla():
    cyberpi.display.show_label("ROBOT", 24, "center")


# "hareket" adlı mesaj gelince bu bölüm kendiliğinden çalışır.
@cyberpi.event.wifi_broadcast("hareket")
def mesaj_geldi():
    komut = cyberpi.wifi_broadcast.get("hareket")
    cyberpi.display.show_label(komut, 32, "center")
    if komut == "ileri":
        cyberpi.mbot2.forward(HIZ)
    elif komut == "geri":
        cyberpi.mbot2.backward(HIZ)
    elif komut == "sag":
        cyberpi.mbot2.turn_right(HIZ)
    elif komut == "sol":
        cyberpi.mbot2.turn_left(HIZ)
    else:
        cyberpi.mbot2.EM_stop("all")
