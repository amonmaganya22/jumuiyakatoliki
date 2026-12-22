
Copilot: # Muundo wa Akaunti na Majukumu

## 1. Usajili wa Muumini

Muumini anajiandikisha mwenyewe kupitia:

- Jina kamili
- Namba ya simu
- PIN au password
- Kigango
- Kanda
- Jumuiya

Akaunti ya muumini huingia kwa hali ya kusubiri uidhinishaji. Mwenyekiti wa Jumuiya ndiye anayeidhinisha muumini.

Baada ya uidhinishaji, muumini anapewa role ya:

```text
MEMBER
```

Muumini aliyeidhinishwa anaweza kuona:

- Eneo lake
- Mikutano ya Jumuiya
- Mahudhurio yake binafsi
- Michango yake binafsi
- Matangazo yanayomhusu
- Kitabu cha Sala
- Ratiba na taarifa za Jumuiya

Muumini haruhusiwi kuona michango ya wanachama wengine.

---

## 2. Mwenyekiti

Mwenyekiti wa Jumuiya haijiandikishi kama `MEMBER` pekee. Ana role ya:

```text
CHAIR
```

Majukumu yake ni:

- Kuidhinisha wanachama wapya
- Kukataa au kufuta usajili usiodhibitishwa
- Kuchagua viongozi wa Jumuiya
- Kusimamia uongozi wa Jumuiya
- Kukuza mwanachama kuwa Katibu, Mweka Hazina au uongozi mwingine
- Kuona muhtasari wa shughuli za Jumuiya
- Kusaidia uthibitisho wa matumizi na michango

Wajibu huu unatangulia role nyingine za uongozi.

---

## 3. Mweka Hazina / Mtunza Fedha

Mwanachama anaweza kuchaguliwa na Mwenyekiti kuwa:

```text
TREASURER
```

Msaidizi wake anaweza kuwa:

```text
VICE_TREASURER
```

Akaunti yake ina portal ya fedha yenye:

- Michango ya mfuko wa ndani wa Jumuiya
- Michango ya uwasilishaji wa Parokia
- Muhtasari wa mapato
- Michango ya mwanachama mmoja binafsi tu kwa mwanachama mwenyewe
- Rekodi za malipo
- Risiti
- Matumizi ya mfuko wa Jumuiya
- Muda wa kampeni
- Utayarishaji wa `RemittanceBatch`
- Uwasilishaji wa pesa hadi Parokia

Mweka Hazina anaendelea kuwa mwanachama wa kawaida. Akaunti yake inaweza kubadilisha context kati ya:

- Eneo Langu
- Mikutano
- Taarifa Binafsi
- Portal ya Fedha

---

## 4. Katibu

Mwanachama anaweza kuchaguliwa na Mwenyekiti kuwa:

```text
SECRETARY
```

Msaidizi wake anaweza kuwa:

```text
VICE_SECRETARY
```

Majukumu ya Katibu:

- Kusimamia mikutano
- Kurekodi agendo
- Kurekodi Injili na tafakari
- Kurekodi mahudhurio
- Kuweka matangazo
- Kuhamisha matangazo yasiyotatuliwa kwenye kikao kijacho
- Kutunza taarifa za Jumuiya
- Kuandaa kumbukumbu za kikao

Katibu anaweza pia kubaki kuwa mwanachama wa kawaida na kubadilisha contexts yake.

---

## 5. Mwenyekiti Msaidizi na Wajibu Wengine

Role nyingine zinazoweza kugawiwa na Mwenyekiti ni:

- `VICE_CHAIR`
- `VICE_TREASURER`
- `VICE_SECRETARY`
- `YOUTH_REP`
- `WOMEN_REP`
- `COMMITTEE_MEMBER`
- `ZONE_LEADER`
- `OUTSTATION_ADMIN`
- `PARISH_ACCOUNTANT`
- `PARISH_ADMIN`

Role haiwezi kuwekwa moja kwa moja kupitia usajili wa umma.

---

## 6. Akaunti yenye Majukumu Mengi

Akaunti moja inaweza kuwa na membership nyingi. Mfano:

```text
Akaunti ya Yohana
├── MEMBER      → Maisha ya Mwanachama
├── TREASURER   → Portal ya Fedha
├── SECRETARY   → Portal ya Mikutano
```

Mwenyekiti wa Jumuiya anaweza pia kuwa Katibu au Mweka Hazina iwapo Jumuiya itaamua hivyo.

Mwanachama anaweza kutumia Context Switcher kubadili majukumu kwa akaunti moja.

---

## 7. Portal ya Parokia

Msimamizi wa Parokia ana role ya:

```text
PARISH_ADMIN
```

Majukumu:

- Kusimamia muundo wa Vigango, Kanda na Jumuiya
- Kubadilisha kipindi cha kiliturujia
- Kusimamia matangazo ya Parokia
- Kuteua maana ya majukumu ya uongozi
- Kusimamia role za msimamizi na mweka hesabu
- Kuona muhtasari wa Parokia
- Kuthibitisha uwasilishaji wa Jumuiya
- Kuangalia audit log

---

## 8. Mweka Hesabu wa Parokia

Mweka hesabu wa Parokia ana role ya:

```text
PARISH_ACCOUNTANT
```

Majukumu:

- Kuangalia muhtasari wa Jumuiya na Vigango
- Kufuatilia remittance
- Kusoma taarifa za kifedha zilizokusanywa
- Kukamilisha rekodi za malipo
- Kusaidia uthibitisho wa kifedha

Ili kuthibitisha uwasilishaji wa moja kwa moja, ruhusa ya `PARISH_ADMIN` inaweza kutumiwa kama hatua ya mwisho ya udhibiti.

---

## 9. Kanuni za Idhini

| Jukumu | Nani anaweza kulikabidhi |
|---|---|
| `MEMBER` | Mwenyekiti wa Jumuiya |
| `CHAIR` | Msimamizi wa Parokia |
| `VICE_CHAIR` | Mwenyekiti au Msimamizi wa Parokia |
| `SECRETARY` | Mwenyekiti |
| `VICE_SECRETARY` | Mwenyekiti |
| `TREASURER` | Mwenyekiti |
| `VICE_TREASURER` | Mwenyekiti |
| `YOUTH_REP` | Mwenyekiti |
| `WOMEN_REP` | Mwenyekiti |
| `COMMITTEE_MEMBER` | Mwenyekiti |
| `ZONE_LEADER` | Mwenyekiti wa Parokia au Msimamizi wa Parokia |
| `OUTSTATION_ADMIN` | Msimamizi wa Parokia |
| `PARISH_ACCOUNTANT` | Msimamizi wa Parokia |
| `PARISH_ADMIN` | Msimamizi Mkuu wa Mfumo |

---

## 10. Mchakato wa Usajili

```text
Mwanachama anajisajili
        ↓
Inasubiri idhini
        ↓
Mwenyekiti anaangalia
        ↓
Anaidhinisha au kukataa
        ↓
Akaunti ya MEMBER huanzishwa
        ↓
Mwenyekiti anaweza kuchagua role ya uongozi
        ↓
User anaonekana portal yake kulingana na role
```

---

## 11. Kanuni za Faragha

- Mwanachama anaweza kuona michango yake pekee.
- Mwenyekiti na Mweka Hazina wanaweza kuona jumla za mifuko.
- Katibu anaweza kuona mahudhurio na taarifa za Jumuiya.
- Kanda na Vigango vinahitaji ruhusa ya kiwango cha uongozi.
- Kiongozi wa Kanda na Kigango hawezi kuona michango ya mtu binafsi.
- Portal ya Parokia inaweza kuona roll-up za Vigango, Kanda na Jumuiya.
- Kila mabadiliko muhimu yanarekodiwa katika `AuditLog`.