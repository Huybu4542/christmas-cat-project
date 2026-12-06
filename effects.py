import math
import random


class Effects:
  def __init__(self, width, height):
    self.width = width
    self.height = height
    self.snow = []
    for layer in range(3):
      count = (55, 38, 18)[layer]
      for _ in range(count):
        self.snow.append({
            "x": random.uniform(0, width),
            "y": random.uniform(0, height),
            "speed": (18, 34, 58)[layer] * random.uniform(0.75, 1.25),
            "drift": random.uniform(0, math.tau),
            "symbol": ("✧", "❅", "❄")[layer],
            "color": ("#c5dcf5", "#e7f5ff", "#ffffff")[layer],
        })
    self.stars = [
        (random.randint(20, width - 20), random.randint(18, 330),
         random.uniform(0, math.tau), random.uniform(0.5, 1.0))
        for _ in range(45)
    ]
    self.particles = []
    self.mouse_x = width * 0.5
    self.mouse_y = height * 0.5

  def update(self, dt, t):
    wind = math.sin(t * 0.55) * 17
    for flake in self.snow:
      flake["y"] += flake["speed"] * dt
      flake["x"] += (wind + math.sin(t * 1.7 + flake["drift"]) * 8) * dt
      if flake["y"] > self.height:
        flake["y"] = -8
        flake["x"] = random.uniform(0, self.width)
      if flake["x"] < 0:
        flake["x"] = self.width
      elif flake["x"] > self.width:
        flake["x"] = 0

    kept = []
    for particle in self.particles:
      particle["life"] -= dt
      particle["x"] += particle["vx"] * dt
      particle["y"] += particle["vy"] * dt
      particle["vy"] += 24 * dt
      if particle["life"] > 0:
        kept.append(particle)
    self.particles = kept

  def burst(self, x, y):
    palette = ("#fff2a6", "#7dd3fc", "#fda4af", "#86efac", "#c4b5fd")
    for _ in range(28):
      angle = random.uniform(0, math.tau)
      speed = random.uniform(35, 105)
      self.particles.append({
          "x": x,
          "y": y,
          "vx": math.cos(angle) * speed,
          "vy": math.sin(angle) * speed - 40,
          "life": random.uniform(0.7, 1.4),
          "symbol": random.choice(("+", "*", ".", "x")),
          "color": random.choice(palette),
      })

