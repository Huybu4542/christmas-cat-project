import math
import os
import struct
import wave


def create_jingle(path):
  sample_rate = 22050
  duration = 12
  melody = [
      (261.63, 0.48), (329.63, 0.48), (392.00, 0.48),
      (523.25, 0.72), (392.00, 0.24), (329.63, 0.48),
      (293.66, 0.48), (349.23, 0.48), (440.00, 0.48),
      (523.25, 0.72), (440.00, 0.24), (349.23, 0.48),
      (261.63, 0.48), (329.63, 0.48), (392.00, 0.48),
      (523.25, 0.72), (587.33, 0.48), (523.25, 0.72),
  ]

  frames = bytearray()
  for frequency, beat in melody:
    count = int(sample_rate * beat)
    for i in range(count):
      phase = i / sample_rate
      envelope = min(1.0, i / 500) * min(1.0, (count - i) / 700)
      primary = math.sin(2 * math.pi * frequency * phase)
      harmony = math.sin(2 * math.pi * frequency * 2 * phase) * 0.18
      bell = math.sin(2 * math.pi * frequency * 3 * phase) * 0.08
      value = int(max(-1.0, min(1.0, (primary + harmony + bell) * envelope * 0.32)) * 32767)
      frames += struct.pack("<h", value)

  if len(frames) / (sample_rate * 2) < duration:
    silence_count = int(sample_rate * 0.25)
    frames += bytes(silence_count * 2)

  os.makedirs(os.path.dirname(path), exist_ok=True)
  with wave.open(path, "wb") as output:
    output.setnchannels(1)
    output.setsampwidth(2)
    output.setframerate(sample_rate)
    output.writeframes(frames)


class ChristmasAudio:
  def __init__(self, project_dir):
    self.path = os.path.join(project_dir, "assets", "christmas_jingle.wav")
    if not os.path.exists(self.path):
      create_jingle(self.path)
    self.enabled = True

  def play(self):
    if not self.enabled:
      return
    try:
      import winsound
      winsound.PlaySound(self.path, winsound.SND_ASYNC | winsound.SND_LOOP)
    except (ImportError, RuntimeError):
      self.enabled = False

  def stop(self):
    try:
      import winsound
      winsound.PlaySound(None, winsound.SND_ASYNC)
    except (ImportError, RuntimeError):
      pass

  def toggle(self):
    self.enabled = not self.enabled
    if self.enabled:
      self.play()
    else:
      self.stop()

