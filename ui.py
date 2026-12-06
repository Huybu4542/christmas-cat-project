import tkinter as tk


class WelcomeUI:
  def __init__(self, root, canvas, on_start):
    self.root = root
    self.canvas = canvas
    self.on_start = on_start
    self.widgets = []

    self.card = canvas.create_rectangle(330, 205, 795, 490, fill="#1b2b43", outline="#b9ddff", width=3)
    self.title = canvas.create_text(562, 250, text="MERRY CHRISTMAS",
                                    fill="#fff0bd", font=("Segoe UI", 28, "bold"), justify="center")
    self.subtitle = canvas.create_text(562, 292,
                                       text="Chuc mot mua Giang Sinh an lanh!",
                                       fill="#e5f3ff", font=("Segoe UI", 13), justify="center")

    self.entry = tk.Entry(root, width=24, font=("Segoe UI", 15),
                          justify="center", bg="#f4f8ff", fg="#243047",
                          relief="flat", insertbackground="#111827")
    self.entry.insert(0, "Ten cua ban")
    self.entry.bind("<FocusIn>", lambda event: self.entry.delete(0, "end") if self.entry.get() == "Ten cua ban" else None)
    entry_window = canvas.create_window(562, 350, window=self.entry)

    self.button = tk.Button(root, text="BAT DAU", command=self.start,
                            font=("Segoe UI", 12, "bold"), fg="#3f2d35",
                            bg="#ffd6a5", activebackground="#ffc078",
                            relief="flat", cursor="hand2", padx=26, pady=7)
    button_window = canvas.create_window(562, 410, window=self.button)
    self.widgets = [self.card, self.title, self.subtitle, entry_window, button_window]

  def start(self):
    name = self.entry.get().strip()
    if not name or name == "Ten cua ban":
      name = "Ban cua toi"
    self.hide()
    self.on_start(name)

  def hide(self):
    for item in self.widgets:
      self.canvas.delete(item)
    self.entry.destroy()
    self.button.destroy()

