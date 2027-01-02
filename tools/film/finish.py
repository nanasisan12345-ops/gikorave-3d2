# blender -b --factory-startup --python tools/film/finish.py -- out.mp4 song.mp3 [height] [from to] : the pictures in frames/ with
# the song from its first moment, the title at the beginning and at the end. from/to: only these pictures.
import bpy, json, os, sys, tempfile
here = os.environ.get('FILM_OUT') or os.path.join(tempfile.gettempdir(), 'gikorave-film')
args = sys.argv[sys.argv.index('--') + 1:]
out, song, height = args[0], args[1], int(args[2]) if len(args) > 2 else 1080
words = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'song.json'), encoding='utf8'))
files = sorted(f for f in os.listdir(os.path.join(here, 'frames')) if f.endswith('.jpg'))
assert [int(f[1:6]) for f in files] == list(range(round(words['end'] * words['fps']))), 'a picture is missing'
s = bpy.context.scene; r = s.render; last = len(files)
r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = height * 16 // 9, height, 100, words['fps']
s.view_settings.view_transform = 'Standard'
ed = s.sequence_editor_create(); strips = ed.strips if hasattr(ed, 'strips') else ed.sequences
film = strips.new_image('film', os.path.join(here, 'frames', files[0]), 1, 1, fit_method='FIT')
for f in files[1:]: film.elements.append(f)
film.frame_final_duration = last
def fade(strip, at):
    for frame, v in at:
        strip.blend_alpha = v; strip.keyframe_insert('blend_alpha', frame=frame)
fade(film, [(1, 0), (24, 1), (last - 50, 1), (last - 4, 0)])
def text(name, line, size, y, start, end):
    try: t = strips.new_effect(name=name, type='TEXT', channel=len(strips) + 1, frame_start=start, length=end - start)
    except TypeError: t = strips.new_effect(name=name, type='TEXT', channel=len(strips) + 1, frame_start=start, frame_end=end)
    t.text, t.font_size, t.location = line, size * height / 1080, (.5, y)
    t.font = bpy.data.fonts.load('C:/Windows/Fonts/YuGothB.ttc', check_existing=True)
    t.use_shadow, t.blend_type = True, 'ALPHA_OVER'
    fade(t, [(start, 0), (start + 20, 1), (end - 24, 1), (end - 1, 0)])
text('title', words['song'], 110, .62, 34, 168)
text('end1', words['song'], 96, .58, last - 190, last - 4)
text('end2', 'gikorave-3d2', 52, .45, last - 175, last - 4)
strips.new_sound('song', song, len(strips) + 2, 1)
s.frame_start, s.frame_end = (int(args[3]), int(args[4])) if len(args) > 4 else (1, last)
if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'VIDEO'
r.image_settings.file_format = 'FFMPEG'
r.ffmpeg.format, r.ffmpeg.codec = 'MPEG4', 'H264'
r.ffmpeg.constant_rate_factor, r.ffmpeg.ffmpeg_preset, r.ffmpeg.gopsize = 'HIGH' if height >= 1080 else 'MEDIUM', 'GOOD', 30
r.ffmpeg.audio_codec, r.ffmpeg.audio_bitrate, r.ffmpeg.audio_mixrate, r.ffmpeg.audio_channels = 'AAC', 256, 48000, 'STEREO'
r.filepath = out
bpy.ops.render.render(animation=True)
print('FILM', out, os.path.getsize(out) // 1024, 'KB', (s.frame_end - s.frame_start + 1) / r.fps, 's')
