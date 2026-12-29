from PIL import Image, ImageDraw

def build_ico(path: str):
    size = 256
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Dark rounded background
    d.rounded_rectangle([8, 8, 248, 248], radius=56, fill=(11, 16, 32, 255), outline=(0, 229, 255, 200), width=6)
    # Abstract C printer housing
    d.arc([48, 56, 204, 200], start=50, end=310, fill=(37, 99, 255, 255), width=24)
    # Paper sheet emerging
    d.rounded_rectangle([94, 108, 178, 212], radius=12, fill=(5, 7, 13, 255), outline=(245, 247, 250, 255), width=8)
    # QR modules inside sheet
    d.rectangle([112, 128, 130, 146], fill=(0, 229, 255, 255))
    d.rectangle([144, 128, 162, 146], fill=(245, 247, 250, 255))
    d.rectangle([112, 160, 130, 178], fill=(245, 247, 250, 255))
    d.rectangle([144, 160, 162, 178], fill=(0, 229, 255, 255))
    img.save(path, format="ICO", sizes=[(256, 256), (128, 128), (64, 64), (32, 32), (16, 16)])

if __name__ == "__main__":
    build_ico("campusink.ico")
    print("Created campusink.ico")
