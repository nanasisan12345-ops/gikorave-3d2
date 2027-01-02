# blender -b --factory-startup --python tools/film/join.py -- out.mp4 [song.mp3 start-second] : the pictures in frames/ as one film.
import bpy, os, sys, tempfile
here = os.environ.get('FILM_OUT') or os.path.join(tempfile.gettempdir(), 'gikorave-film')
args = sys.argv[sys.argv.index('--') + 1:]
files = sorted(f for f in os.listdir(os.path.join(here, 'frames')) if f.endswith('.jpg'))
assert [int(f[1:6]) for f in files] == list(range(len(files))), 'a picture is missing'
s = bpy.context.scene
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 1920, 1080, 100
s.render.fps = 30
s.frame_start, s.frame_end = 1, len(files)
s.view_settings.view_transform = 'Standard'
ed = s.sequence_editor_create()
strips = ed.strips if hasattr(ed, 'strips') else ed.sequences
film = strips.new_image('film', os.path.join(here, 'frames', files[0]), 1, 1)
for f in files[1:]: film.elements.append(f)
film.frame_final_duration = len(files)
def fade(strip, at):
    for frame, v in at:
        strip.blend_alpha = v
        strip.keyframe_insert('blend_alpha', frame=frame)
fade(film, [(1, 0), (16, 1), (len(files) - 24, 1), (len(files), 0)])
def text(words, size, y, start, end):
    try: t = strips.new_effect(name=words, type='TEXT', channel=len(strips) + 1, frame_start=start, length=end - start)
    except TypeError: t = strips.new_effect(name=words, type='TEXT', channel=len(strips) + 1, frame_start=start, frame_end=end)
    t.text, t.font_size, t.location = words, size, (.5, y)
    t.font = bpy.data.fonts.load('C:/Windows/Fonts/YuGothB.ttc', check_existing=True)
    t.use_shadow = True
    t.blend_type = 'ALPHA_OVER'
    fade(t, [(start, 0), (start + 18, 1), (end - 24, 1), (end - 1, 0)])
last = len(files)
text('gikorave-3d2', 120, .56, last - 110, last)
text('ミュージックビデオ 試し撮り', 44, .44, last - 100, last)
if len(args) > 1:
    a = strips.new_sound('song', args[1], len(strips) + 2, 1 - int(float(args[2]) * 30))
    a.frame_offset_start = float(args[2]) * 30
r = s.render
if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'VIDEO'
r.image_settings.file_format = 'FFMPEG'
r.ffmpeg.format, r.ffmpeg.codec = 'MPEG4', 'H264'
r.ffmpeg.constant_rate_factor, r.ffmpeg.ffmpeg_preset, r.ffmpeg.gopsize = 'HIGH', 'GOOD', 30
r.ffmpeg.audio_codec = 'AAC' if len(args) > 1 else 'NONE'
r.filepath = args[0]
bpy.ops.render.render(animation=True)
print('FILM', args[0], os.path.getsize(args[0]) // 1024, 'KB', len(files) / 30, 's')
