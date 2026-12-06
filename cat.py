import math


def clamp(value):
  return max(0, min(255, int(value)))


def cat_color(px, py, cx, cy, t, mouse_x, mouse_y, light_mode, bulbs):
  head_cy = cy - 137 + math.sin(t * 1.9) * 1.8
  breath = math.sin(t * 2.2)

  tail_prog = (cy + 230 - py) / 260
  if cx - 255 <= px <= cx - 95 and 0 <= tail_prog <= 1:
    base = -math.sin(tail_prog * 2.5) * 78 - tail_prog ** 1.8 * 32
    wave = math.sin(t * 2.6 - tail_prog * 4.2) * (12 + tail_prog * 26)
    tail_x = cx - 122 + base + wave
    thickness = 20 * (1 - 0.35 * tail_prog ** 2.2)
    if abs(px - tail_x) <= thickness:
      shade = 1 - 0.32 * (abs(px - tail_x) / thickness) ** 2
      stripe = 0.62 if int(tail_prog * 11) % 2 == 0 else 1
      value = clamp((164 + math.sin(px * .75 + py * .45) * 12) * shade * stripe)
      return value, value, clamp(value + 8)

  bow_y = cy - 14
  if abs(py - bow_y) < 24 and abs(px - cx) < 44:
    if abs(px - cx) < 11 and abs(py - bow_y) < 11:
      return 246, 58, 68
    if abs(py - bow_y) <= abs(px - cx) * 0.52 + 5:
      shade = 0.82 + 0.18 * math.cos((px - cx) * .14)
      return clamp(225 * shade), clamp(28 * shade), clamp(38 * shade)

  for lx, ly, red, green, blue in bulbs:
    dx = (px - lx) / 7
    dy = (py - ly) / 9
    if dx * dx + dy * dy <= 1:
      return clamp(red + 70), clamp(green + 70), clamp(blue + 70)

  ear_tip_r = cx + 92 + math.sin((t % 4.5) * 18) * 7 if (t % 4.5) < 0.7 else cx + 92
  head_norm = ((px - cx) / 132) ** 2 + ((py - head_cy) / 112) ** 2
  left_ear = head_cy - 155 <= py <= head_cy - 45 and cx - 125 <= px <= cx - 22 and py - (head_cy - 155) > abs(px - (cx - 92)) * 1.25
  right_ear = head_cy - 155 <= py <= head_cy - 45 and cx + 22 <= px <= cx + 128 and py - (head_cy - 155) > abs(px - ear_tip_r) * 1.25

  if head_norm <= 1 or left_ear or right_ear:
    if left_ear and py > head_cy - 128 and abs(px - (cx - 90)) < 32:
      return 226, 154, 171
    if right_ear and py > head_cy - 128 and abs(px - ear_tip_r) < 32:
      return 226, 154, 171

    blink = t % 3.8
    close = 0.0
    if blink < 0.24:
      close = math.sin(blink / 0.24 * math.pi)
    for side in (-1, 1):
      ex = cx + side * 52
      ey = head_cy + 8
      eye_norm = ((px - ex) / 27) ** 2 + ((py - ey) / 17) ** 2
      if eye_norm <= 1:
        lid_y = ey - 13 * close
        if py < lid_y:
          return 76, 62, 67
        look_x = max(-1, min(1, (mouse_x - cx) / 300))
        look_y = max(-1, min(1, (mouse_y - 230) / 260))
        pupil_x = ex + look_x * 5
        pupil_y = ey + look_y * 3
        pupil = ((px - pupil_x) / 5) ** 2 + ((py - pupil_y) / 10) ** 2
        glint = ((px - (pupil_x - 2)) / 3) ** 2 + ((py - (pupil_y - 3)) / 3) ** 2
        sparkle = ((px - (ex - 11)) / 2.5) ** 2 + ((py - (ey - 7)) / 2.5) ** 2
        if sparkle <= 1 or glint <= 1:
          return 255, 255, 239
        if pupil <= 1:
          return 38, 29, 34
        amber = 1 - eye_norm * 0.12
        return clamp(255 * amber), clamp(202 * amber), clamp(76 * amber)

    nose_drop = py - (head_cy + 28)
    if 0 <= nose_drop <= 7 and abs(px - cx) <= nose_drop * 0.72 + 1:
      return 238, 132, 153
    mouth_y = head_cy + 37 + abs(px - cx) * 0.28
    if abs(px - cx) <= 11 and abs(py - mouth_y) < 1.6:
      return 103, 77, 82

    for side in (-1, 1):
      for level in (-16, 0, 16):
        start_x = cx + side * 24
        end_x = cx + side * 112
        if min(start_x, end_x) <= px <= max(start_x, end_x):
          line_y = head_cy + 38 + level + side * (px - cx) * 0.12
          if abs(py - line_y) < 1.4:
            return 225, 225, 232

    muzzle = ((px - cx) / 42) ** 2 + ((py - (head_cy + 36)) / 25) ** 2
    if muzzle <= 1:
      value = clamp(238 + math.sin(px * .55 + py * .35) * 5)
      return value, clamp(value - 3), clamp(value + 2)

    v_width = max(0, (py - (head_cy - 48)) * .88)
    white = py >= head_cy - 48 and abs(px - cx) <= v_width
    texture = math.sin(px * .65 + math.cos(py * .4) * 2.2) * 14
    edge = max(.55, 1 - .22 * min(1, head_norm))
    if white:
      value = clamp((232 + texture * .5) * edge)
      cheek = min(math.hypot((px - cx + 68) / 1.45, py - head_cy - 31),
                  math.hypot((px - cx - 68) / 1.45, py - head_cy - 31))
      if cheek < 20:
        blush = (1 - cheek / 20) * .42
        return clamp(value + 24 * blush), clamp(value - 47 * blush), clamp(value - 35 * blush)
      return value, value, clamp(value + 5)

    stripe = 1
    if head_cy - 105 <= py <= head_cy - 52 and any(abs(px - (cx + sx)) < 6.5 for sx in (-26, 0, 26)):
      stripe = .48
    elif head_cy - 15 <= py <= head_cy + 35 and abs(px - cx) > 85:
      stripe = .55 if int((py - head_cy) / 11) % 2 == 0 else 1
    value = clamp((166 + texture) * edge * stripe)
    return value, value, clamp(value + 5)

  if cy - 25 <= py <= cy + 275:
    if cy + 225 <= py <= cy + 272:
      for paw_x, paw_y, rx, ry in ((cx-115, cy+245, 34, 22), (cx-44, cy+252, 32, 21),
                                   (cx+44, cy+252, 32, 21), (cx+115, cy+245, 34, 22)):
        norm = ((px-paw_x)/rx) ** 2 + ((py-paw_y)/ry) ** 2
        if norm <= 1:
          value = clamp(238 * (1 - .28 * norm))
          if py > paw_y + 2 and any(abs(px-(paw_x+toe)) < 1.8 for toe in (-10, 10)):
            return 95, 95, 105
          for toe in (-11, 0, 11):
            if ((px-(paw_x+toe))/7) ** 2 + ((py-(paw_y+5))/6) ** 2 <= 1:
              return 232, 142, 148
          return value, value, clamp(value + 6)

    for side in (-1, 1):
      arm_x = cx + side * 44
      if abs(px - arm_x) <= 31:
        arm_prog = (py - (cy + 25)) / 223
        cylinder = 1 - .25 * ((px-arm_x)/31) ** 2
        if arm_prog > .68:
          value = clamp((243 + math.sin(px*.7+py*.4)*7) * cylinder)
        else:
          stripe = .65 if int(py/18) % 2 == 0 else 1
          value = clamp((166 + math.sin(px*.7+py*.4)*10) * cylinder * stripe)
        return value, value, clamp(value + 5)

    body_prog = (py-(cy-25))/275
    half_width = 104 + body_prog * 58
    if py > cy + 215:
      half_width -= (py-(cy+215))* .9
    if abs(px-cx) <= half_width:
      texture = math.sin(px*.65+py*.35)*14
      if abs(px-cx) <= 22:
        value = clamp(240 + texture*.4)
        return value, value, clamp(value+4)
      stripe = .62 if int(py/20) % 2 == 0 else 1
      edge = max(.55, 1-.25*(abs(px-cx)/max(1, half_width))**2)
      value = clamp((145+texture)*stripe*edge)
      return value, value, clamp(value+5)

  return None
