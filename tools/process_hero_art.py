#!/usr/bin/env python3
"""Process generated hero artwork into clean game assets (transparent rounded app icon, favicons, menu background)."""
import os
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

BRAIN_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/97fa8565-2496-4981-8a34-aed6f92f8079"
REPO_DIR = "/home/antigravity/PopeyeBombMan"

def flood_remove_white_bg(img: Image.Image, threshold: int = 238) -> Image.Image:
    """Remove exterior white background connected to image borders while keeping interior whites (like sailor cap!)."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = [[False] * w for _ in range(h)]
    q = deque()

    def is_bg_white(r, g, b):
        return r >= threshold and g >= threshold and b >= threshold and max(r, g, b) - min(r, g, b) < 28

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_bg_white(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_bg_white(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, a = px[nx, ny]
                if is_bg_white(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Soft feather 1px fringe adjacent to transparent pixels that are still bright near-white
    alpha = rgba.split()[3]
    a_px = alpha.load()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if a_px[x, y] > 0:
                r, g, b, _ = px[x, y]
                if r > 200 and g > 200 and b > 200 and max(r, g, b) - min(r, g, b) < 25:
                    # Check if touches transparent pixel
                    touches_t = any(
                        a_px[x + dx, y + dy] == 0
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                    )
                    if touches_t:
                        px[x, y] = (r, g, b, 90)
    return rgba


def build_rounded_app_icon(emblem_rgba: Image.Image, size: int = 512) -> Image.Image:
    """Create a polished rounded-square nautical app icon with transparent corners."""
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bg = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(bg)

    # Rich sunlit ocean-navy gradient background inside rounded square
    for y in range(size):
        t = y / (size - 1)
        r = int(20 * (1 - t) + 12 * t)
        g = int(138 * (1 - t) + 54 * t)
        b = int(218 * (1 - t) + 122 * t)
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))

    # Subtle diagonal glossy highlight in upper-left
    gloss = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(gloss)
    gdraw.ellipse([-size * 0.25, -size * 0.35, size * 0.95, size * 0.62], fill=(255, 255, 255, 42))
    bg = Image.alpha_composite(bg, gloss)

    # Brass outer frame border inside rounded square
    radius = int(size * 0.22)
    mask = Image.new("L", (size, size), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    canvas.paste(bg, (0, 0), mask)

    # Draw beveled brass & navy rim
    rim = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rdraw = ImageDraw.Draw(rim)
    rdraw.rounded_rectangle([6, 6, size - 7, size - 7], radius=radius - 5, outline=(245, 198, 72, 255), width=14)
    rdraw.rounded_rectangle([2, 2, size - 3, size - 3], radius=radius - 2, outline=(16, 30, 54, 255), width=7)
    rdraw.rounded_rectangle([18, 18, size - 19, size - 19], radius=radius - 14, outline=(16, 30, 54, 210), width=4)
    canvas = Image.alpha_composite(canvas, rim)

    # Paste transparent Popeye medallion centered slightly larger for strong silhouette
    emblem_size = int(size * 0.90)
    emblem_resized = emblem_rgba.resize((emblem_size, emblem_size), Image.Resampling.LANCZOS)
    offset = (size - emblem_size) // 2
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    layer.paste(emblem_resized, (offset, offset), emblem_resized)
    canvas = Image.alpha_composite(canvas, layer)

    # Re-apply crisp outer rounded-square mask so corners are 100% transparent
    final_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    final_img.paste(canvas, (0, 0), mask)
    return final_img


def main():
    # 1. Menu background -> optimized 1280x720 crisp PNG
    menu_src = os.path.join(BRAIN_DIR, "menu_bg_1796553126027.jpg")
    menu_img = Image.open(menu_src).convert("RGB")
    menu_img = menu_img.resize((1280, 720), Image.Resampling.LANCZOS)
    menu_dst = os.path.join(REPO_DIR, "assets/backgrounds/menu_bg.png")
    menu_img.save(menu_dst, "PNG", optimize=True)
    print("Saved:", menu_dst, menu_img.size)

    # 2. App icon -> transparent medallion + rounded-square app icon + favicons
    icon_src = os.path.join(BRAIN_DIR, "app_icon_1796553124351.jpg")
    raw_icon = Image.open(icon_src)
    emblem = flood_remove_white_bg(raw_icon, threshold=236)
    # Trim bounding box cleanly
    bbox = emblem.getbbox()
    if bbox:
        emblem = emblem.crop(bbox)
    emblem_out = os.path.join(REPO_DIR, "assets/icons/popeye_emblem.png")
    emblem.resize((512, 512), Image.Resampling.LANCZOS).save(emblem_out, "PNG", optimize=True)
    print("Saved:", emblem_out)

    app_512 = build_rounded_app_icon(emblem, 512)
    app_512.save(os.path.join(REPO_DIR, "assets/icons/app_icon.png"), "PNG", optimize=True)
    app_512.resize((192, 192), Image.Resampling.LANCZOS).save(
        os.path.join(REPO_DIR, "assets/icons/icon-192.png"), "PNG", optimize=True
    )
    app_64 = app_512.resize((64, 64), Image.Resampling.LANCZOS)
    app_64.save(os.path.join(REPO_DIR, "assets/icons/favicon.png"), "PNG", optimize=True)
    app_512.save(
        os.path.join(REPO_DIR, "assets/icons/favicon.ico"),
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64)],
    )
    print("Saved app_icon.png, icon-192.png, favicon.png, favicon.ico")


if __name__ == "__main__":
    main()
