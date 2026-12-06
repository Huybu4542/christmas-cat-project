import math
import os
import tkinter as tk
import time

from audio import ChristmasAudio
from cat import cat_color
from config import (
    WIDTH, HEIGHT, CELL_SIZE, COLS, ROWS, TARGET_FPS, FRAME_MS,
    CAT_CX, TREE_X,
)
from effects import Effects
from ui import WelcomeUI
from winter_scene import make_scene, bright_state


PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))

root = tk.Tk()
root.title("Merry Christmas - Winter Cat")
root.resizable(False, False)

canvas = tk.Canvas(root, width=WIDTH, height=HEIGHT, bg="#111a2b",
                   highlightthickness=0)
canvas.pack()

cells = [[None for _ in range(COLS)] for _ in range(ROWS)]
previous = [[("", "", None) for _ in range(COLS)] for _ in range(ROWS)]
for row in range(ROWS):
  y = row * CELL_SIZE
  for col in range(COLS):
    x = col * CELL_SIZE
    cells[row][col] = canvas.create_text(
        x, y, text="", fill="#000000",
        font=("Consolas", 7, "bold"), anchor="nw")

effects = Effects(WIDTH, HEIGHT)
scene_cache = make_scene(WIDTH, HEIGHT, COLS, ROWS, CELL_SIZE, CAT_CX, TREE_X, None, effects)
audio = ChristmasAudio(PROJECT_DIR)

state = {
    "started": False,
    "name": "Ban cua toi",
    "t": 0.0,
    "mouse_x": CAT_CX,
    "mouse_y": 300,
    "light_mode": 0,
}


def on_mouse_move(event):
  state["mouse_x"] = event.x
  state["mouse_y"] = event.y


def on_click(event):
  if not state["started"]:
    return
  state["light_mode"] = (state["light_mode"] + 1) % 3
  effects.burst(event.x, event.y)


def on_key(event):
  if event.char.lower() == "m":
    audio.toggle()


canvas.bind("<Motion>", on_mouse_move)
canvas.bind("<Button-1>", on_click)
root.bind("<Key>", on_key)


def start_game(name):
  state["started"] = True
  state["name"] = name
  audio.play()
  canvas.create_text(
      WIDTH - 18, 18,
      text="CHUC GiANG SINH VUI VE, {}!".format(name.upper()),
      fill="#fff1c2", font=("Segoe UI", 12, "bold"),
      anchor="ne")


welcome = WelcomeUI(root, canvas, start_game)
status_item = canvas.create_text(
    14, HEIGHT - 16, text="30 FPS  |  Click: doi den  |  M: bat/tat nhac",
    fill="#415a77", font=("Consolas", 8, "bold"), anchor="nw")


def make_bulbs(t, cy):
  palette = ((85, 190, 255), (95, 255, 150), (255, 220, 95),
             (255, 95, 120), (220, 150, 255))
  bulbs = []
  for row, (base_y, offset, width_limit, step, sag) in enumerate((
      (cy + 75, -125, 135, 38, 20),
      (cy + 175, -155, 165, 42, 15),
  )):
    for index, lx in enumerate(range(CAT_CX + offset, CAT_CX + width_limit, step)):
      span = max(abs(offset), abs(width_limit))
      norm = (lx - CAT_CX) / span
      ly = base_y + (1 - norm * norm) * sag
      red, green, blue = palette[(index + row * 2) % len(palette)]
      mode = state["light_mode"]
      if mode == 0:
        pulse = max(.35, .75 + .25 * math.sin(t * 4.2 + index * 1.3 + row))
      elif mode == 1:
        pulse = 1 if ((t * 5 - index - row) % 7) < 1.8 else .25
      else:
        pulse = .75 + .25 * math.sin(t * 3 + lx * .02)
      bulbs.append((lx, ly, red * pulse, green * pulse, blue * pulse))
  return bulbs


last_time = time.perf_counter()


def update():
  global last_time
  now = time.perf_counter()
  dt = max(.001, min(.05, now - last_time))
  last_time = now
  state["t"] += dt
  t = state["t"]
  effects.update(dt, t)

  cy = 344 + math.sin(t * 2.2) * 2
  bulbs = make_bulbs(t, cy)

  for row in range(ROWS):
    py = row * CELL_SIZE + CELL_SIZE // 2
    for col in range(COLS):
      px = col * CELL_SIZE + CELL_SIZE // 2

      is_snow = False
      for flake in effects.snow:
        fx = int(flake["x"] // CELL_SIZE)
        fy = int(flake["y"] // CELL_SIZE)
        if row == fy and col == fx and not (245 <= px <= 615 and 190 <= py <= 620):
          is_snow = (flake["symbol"], flake["color"])
          break

      font = ("Consolas", 7, "bold")
      if is_snow:
        char, color = is_snow
        font = ("Segoe UI Symbol", 9, "bold")
      else:
        red, green, blue = scene_cache[row][col]
        cat = None
        if state["started"]:
          cat = cat_color(px, py, CAT_CX, cy, t, state["mouse_x"],
                          state["mouse_y"], state["light_mode"], bulbs)
        if cat is not None:
          red, green, blue = cat
        else:
          for lx, ly, lr, lg, lb in bulbs:
            dx = px - lx
            dy = py - ly
            radius = 68
            dist_sq = dx * dx + dy * dy
            if dist_sq < radius * radius:
              factor = (1 - dist_sq / (radius * radius)) * .7
              red = red + lr * factor
              green = green + lg * factor
              blue = blue + lb * factor
        char, color = bright_state(red, green, blue)

      for particle in effects.particles:
        fx = int(particle["x"] // CELL_SIZE)
        fy = int(particle["y"] // CELL_SIZE)
        if row == fy and col == fx:
          char = particle["symbol"]
          color = particle["color"]
          font = ("Consolas", 7, "bold")
          break

      if previous[row][col] != (char, color, font):
        previous[row][col] = (char, color, font)
        canvas.itemconfig(cells[row][col], text=char,
                          fill=color if color else "#000000", font=font)

  elapsed_ms = int((time.perf_counter() - now) * 1000)
  root.after(max(1, FRAME_MS - elapsed_ms), update)


update()
root.mainloop()
