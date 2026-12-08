---
title: "SDR & cellular signal analysis: lab notes"
summary: "Working notes from GSM and LTE experiments on DragonOS R37.1 with RTL-SDR and USRP hardware: gr-gsm, OpenBTS power control, LTE cell search and USRP checks."
published: 2021-08-31
topics: [sensing]
related: [projects/rf-power-analyzer]
---

Notes from DragonOS R37.1 cellular experiments, kept for my own reference. Only transmit where you are licensed to, and only into a shielded environment or on permitted frequencies.

## GSM

Check a GSM cell with gr-gsm, setting the BCCH frequency of the channel in the GUI:

```
grgsm_livemon
```

If the signal is strong enough to decode, it starts streaming GSMTAP packets. Inspect them with:

```
sudo wireshark -k -Y 'gsmtap' -i lo
```

OpenBTS power control (`config`, `devconfig` to inspect settings). Lower numbers mean more power:

```
power 5 5      # strong
power 80 80    # weakest
```

The strongest settings can burn out the output stage: I never used more than `3 3` for a few seconds; `10 10` is fine for longer periods.

## LTE

Cell search and tracking with an RTL-SDR (note the RTL-SDR's upper frequency limit of roughly 1.7–1.8 GHz):

```
CellSearch --freq-start 1845e6
LTE-Tracker -f 954.9e6
```

## USRP

Find USRP devices, a good first check that the system is configured correctly:

```
uhd_find_devices
```

Transmit a strictly defined test signal:

```
uhd_siggen
```
