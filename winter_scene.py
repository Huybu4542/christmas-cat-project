import math


def clamp(value):
  return max(0, min(255, int(value)))


def make_scene(width, height, cols, rows, cell_size, cat_cx, tree_x, cat, effects):
  scene = []
  ornaments = (
      (tree_x - 42, 220, (255, 207, 91)),
      (tree_x + 45, 286, (255, 116, 128)),
      (tree_x - 40, 330, (139, 213, 255)),
      (tree_x + 70, 400, (255, 207, 91)),
      (tree_x - 95, 465, (255, 116, 128)),
      (tree_x + 32, 510, (139, 213, 255)),
  )
  for row in range(rows):
    py = row * cell_size + cell_size // 2
    line = []
    for col in range(cols):
      px = col * cell_size + cell_size // 2
      sky = py / height
      color = (clamp(12 + sky * 12), clamp(21 + sky * 18), clamp(38 + sky * 27))

      moon_dx = px - 135
      moon_dy = py - 105
      moon_dist = math.hypot(moon_dx, moon_dy)
      if moon_dist < 220:
        glow = (1 - moon_dist / 220) ** 2
        color = (clamp(color[0] + 65 * glow),
                 clamp(color[1] + 78 * glow),
                 clamp(color[2] + 112 * glow))
      if moon_dist < 42 and math.hypot(px - 152, py - 96) > 35:
        color = (255, 247, 218)

      ground_y = 588 + math.sin(px * 0.008) * 14 + math.cos(px * 0.022) * 6
      if py >= ground_y:
        depth = min(1.0, (py - ground_y) / 85)
        snow = 224 - depth * 36 + math.sin(px * 0.18 + py * 0.25) * 7
        color = (clamp(snow * 0.91), clamp(snow * 0.96), clamp(snow + 18))

      if 465 <= py <= 595 and px < 235:
        if abs(py - 505) < 6 or abs(py - 555) < 6:
          color = (78, 61, 48)
        elif px % 48 < 12:
          color = (220, 232, 244) if py < 473 else (82, 64, 50)
        if 72 <= px <= 132 and 504 <= py <= 552:
          if px <= 78 or px >= 126 or py <= 510 or py >= 546:
            color = (116, 72, 48)
          else:
            glow = 0.5 + 0.5 * math.sin(px * 0.08 + py * 0.05)
            color = (clamp(255 * glow), clamp(184 + 45 * glow), clamp(87 + 45 * glow))

      if 95 <= py <= 590 and abs(px - tree_x) < 235:
        if 535 <= py <= 592 and abs(px - tree_x) <= 24:
          color = (92, 58, 36)
        elif 95 <= py <= 545:
          tier = int((py - 95) // 64)
          if 0 <= tier < 7:
            y_top = 95 + tier * 64
            progress = (py - y_top) / 76
            width_limit = (36 + tier * 29) * progress
            jagged = math.sin(px * 0.24 + tier * 1.9) * 8
            if abs(px - tree_x) <= width_limit + jagged:
              rim = progress > 0.82 and abs(px - tree_x) > width_limit * 0.35
              if rim:
                color = (233, 244, 255)
              else:
                shade = 0.45 + 0.55 * (1 - abs(px - tree_x) / max(1, width_limit))
                texture = 0.88 + 0.12 * math.sin(px * 0.4 + py * 0.3)
                color = (clamp(32 * shade * texture),
                         clamp(139 * shade * texture),
                         clamp(76 * shade * texture))

      if abs(px - tree_x) <= 7 and abs(py - 88) <= 7:
        color = (255, 218, 112)
      for ox, oy, ornament_color in ornaments:
        if math.hypot(px - ox, py - oy) <= 7:
          color = ornament_color

      gifts = [
          (tree_x - 95, 552, 48, 38, (215, 38, 52), (248, 210, 65)),
          (tree_x - 42, 562, 38, 30, (42, 115, 225), (245, 245, 250)),
          (tree_x + 68, 555, 52, 36, (230, 165, 35), (215, 35, 50)),
      ]
      for gx, gy, gw, gh, box, ribbon in gifts:
        if abs(px - gx) <= gw // 2 and abs(py - gy) <= gh // 2:
          color = ribbon if abs(px - gx) <= 4 or abs(py - gy) <= 3 else box
          break

      line.append(color)
    scene.append(line)
  return scene


def bright_state(red, green, blue, boost=1.15):
  red = clamp(red * boost)
  green = clamp(green * boost)
  blue = clamp(blue * boost)
  brightness = 0.299 * red + 0.587 * green + 0.114 * blue
  if brightness < 10:
    return "", ""
  chars = " .:-=+*#%@"
  char = chars[min(len(chars) - 1, int(brightness / 255 * (len(chars) - 1)))]
  return char, "#{:02x}{:02x}{:02x}".format(red, green, blue)
