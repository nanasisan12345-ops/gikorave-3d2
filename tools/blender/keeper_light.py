# Run by keeper_room.py. Measures, for every corner of the room, how much light each kind of lamp brings there and how
# far it stands in a nook, and writes assets/keeper/room.bin: a list of what is where, then the lists themselves.
SAMPLES = 96 if 'fast' in ARGS else 1024
def corners(o):
    me = o.data; n = len(me.loops); me.calc_loop_triangles(); T_ = len(me.loop_triangles)
    co = np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co = co.reshape(-1,3); vi = np.empty(n,np.int32); me.loops.foreach_get('vertex_index',vi); cn = np.empty(n*3,np.float32); me.corner_normals.foreach_get('vector',cn); cn = cn.reshape(-1,3)
    fc = np.empty(len(me.polygons)*3,np.float32); me.polygons.foreach_get('center',fc); fc = fc.reshape(-1,3); ls = np.empty(len(me.polygons),np.int32); me.polygons.foreach_get('loop_total',ls); mi = np.empty(len(me.polygons),np.int32); me.polygons.foreach_get('material_index',mi); face = np.repeat(np.arange(len(me.polygons)),ls)
    uv = np.empty(n*2,np.float32); me.uv_layers[0].data.foreach_get('uv',uv); uv = uv.reshape(-1,2); tri = np.empty(T_*3,np.int32); me.loop_triangles.foreach_get('loops',tri)
    pics = np.isin(mi[face],[NAMES.index('pic'),NAMES.index('sticker')]); u_ = np.where(pics[:,None],np.round(uv*64),0).astype(np.int32)
    key = np.column_stack([vi,np.round(cn*36).astype(np.int32),mi[face],u_]); _, first, group = np.unique(key,axis=0,return_index=True,return_inverse=True); group = group.reshape(-1); m = len(first)
    inward = np.zeros((m,3),np.float32); np.add.at(inward,group,fc[face]-co[vi]); inward /= np.bincount(group,minlength=m)[:,None]; far = np.linalg.norm(inward,axis=1,keepdims=True)+1e-9; inward *= np.minimum(.03,far*.35)/far
    return dict(pos=co[vi[first]],nor=cn[first],kind=mi[face][first],uv=uv[first],tri=group[tri].reshape(-1,3),probe=co[vi[first]]+inward+cn[first]*.0035)
G_ = corners(O); m = len(G_['pos']); pos, nn = G_['probe'], G_['nor']
side = np.cross(nn,np.where(np.abs(nn[:,2:3]) < .9,[[0,0,1]],[[1,0,0]])); side /= np.linalg.norm(side,axis=1,keepdims=True)+1e-9; other = np.cross(nn,side); e_ = .0012
pr = np.stack([pos+side*e_,pos-side*e_*.5+other*e_*.87,pos-side*e_*.5-other*e_*.87],1).reshape(-1,3)
pm = bpy.data.meshes.new('Probe'); pm.from_pydata(pr.tolist(),[],np.arange(m*3).reshape(-1,3).tolist()); white = bpy.data.materials.new('w'); pm.materials.append(white); po = bpy.data.objects.new('Probe',pm); S.collection.objects.link(po)
for k in ('visible_diffuse','visible_glossy','visible_shadow','visible_transmission','visible_camera'): setattr(po,k,False)
for n in NAMES:      # every surface matt while light is measured, and tubes do not count twice
    b = next(x for x in bpy.data.materials[n].node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs; b['Metallic'].default_value = 0; b['Roughness'].default_value = 1; b['Emission Strength'].default_value = 0; b['Specular IOR Level'].default_value = 0
    c = F[n][0]; b['Base Color'].default_value = (*[min(.8,x*1.25+.03) for x in lin(c)],1) if F[n][4] < .5 else (.3,.3,.3,1)
for o,_ in LAMPS: o.data.color = (1,1,1)
kind = engine(SAMPLES); S.cycles.use_denoising = False; bk = S.render.bake; bk.target = 'VERTEX_COLORS'; bk.use_pass_direct = bk.use_pass_indirect = True; bk.use_pass_color = False; bk.margin = 0
S.world = bpy.data.worlds.new('w'); S.world.light_settings.distance = .55
bpy.ops.object.select_all(action='DESELECT'); po.select_set(True); bpy.context.view_layer.objects.active = po; got = []
for k in SETS+['ao']:
    for o,s in LAMPS: o.hide_render = s != k
    a = pm.color_attributes.new(k,'FLOAT_COLOR','POINT'); pm.color_attributes.active_color = a; pm.color_attributes.render_color_index = list(pm.color_attributes).index(a)
    if k == 'ao': S.cycles.samples = min(SAMPLES,256)
    bpy.ops.object.bake(type='AO' if k == 'ao' else 'DIFFUSE'); v = np.empty(m*12,np.float32); pm.color_attributes[k].data.foreach_get('color',v); got.append(v.reshape(m,3,4)[:,:,:3].mean((1,2)))
    print('light', k, kind, 'mean', got[-1].mean().round(4), 'most', got[-1].max().round(2), flush=True)
L_ = np.stack(got,1)
# A corner that is buried in another piece got no light: it takes that of its neighbours. And a little smoothing along each surface.
t = G_['tri']; ed = np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); ed = np.concatenate([ed,ed[:,::-1]])
for i in range(6):
    dark_ = L_[:,6] < .02; ok = ~dark_[ed[:,1]]; s_ = np.zeros_like(L_); w_s = np.zeros(m); np.add.at(s_,ed[ok,0],L_[ed[ok,1]]); np.add.at(w_s,ed[ok,0],1); fix = dark_&(w_s > 0); L_[fix] = s_[fix]/w_s[fix][:,None]*.8
    if not fix.any(): break
for i in range(2): s_ = np.zeros_like(L_); w_s = np.zeros(m); np.add.at(s_,ed[:,0],L_[ed[:,1]]); np.add.at(w_s,ed[:,0],1); L_ = L_*.72+.28*s_/np.maximum(w_s,1)[:,None]
reach = [max(.02,float(np.percentile(L_[:,i],99.6))) for i in range(6)]+[1.]
light = np.zeros((m,8),np.uint8); light[:,:7] = np.round(np.sqrt(np.clip(L_/np.array(reach),0,1))*255)
pic = np.isin(G_['kind'],[NAMES.index('pic'),NAMES.index('sticker')]); parts, about = [], {'step': 6/32767, 'sets': SETS, 'reach': [round(r,4) for r in reach], 'finish': [[n,*F[n]] for n in NAMES], 'tubes': [[k,[[round(c,3) for c in (p[0],p[2],-p[1])] for p in q]] for k,q in GLOW], 'cat': [round(c,3) for c in (ex,float(near.max()),-ey)]}; at_ = 0
def keep(name, a):
    global at_
    b = a.tobytes(); g = -len(b)&3; parts.append(b+b'\0'*g); r = [at_,len(b)]; at_ += len(b)+g; return r
turn_ = lambda a: np.stack([a[:,0],a[:,2],-a[:,1]],1)
for name,sel in (('room',~pic),('pics',pic)):
    new = np.cumsum(sel)-1; t_ = G_['tri'][sel[G_['tri'][:,0]]]; idx = new[t_].reshape(-1)
    d = {'place': keep('p',np.round(turn_(G_['pos'][sel])/about['step']).astype(np.int16)), 'normal': keep('n',np.round(turn_(nn[sel])*127).astype(np.int8)), 'kind': keep('k',G_['kind'][sel].astype(np.uint8)), 'light': keep('l',light[sel]), 'index': keep('i',idx.astype(np.uint32)), 'corners': int(sel.sum())}
    if name == 'pics': d['uv'] = keep('u',G_['uv'][sel].astype(np.float32))
    about[name] = d
# What has fur: the same corners once more, drawn in many layers by the page. What lies hidden needs none.
FUR = {'fluff': .036, 'quilt': .008, 'cat': .006, 'catw': .004, 'rug': .015, 'catbed': .012}
new = np.cumsum(~pic)-1; t_ = G_['tri']; hairy = np.isin(G_['kind'][t_[:,0]],[NAMES.index(n) for n in FUR])&(L_[t_,6].mean(1) > .07); about['fur'] = {'index': keep('f',new[t_[hairy]].reshape(-1).astype(np.uint32)), 'long': FUR}; print('FUR', int(hairy.sum()))
head = json.dumps(about,separators=(',',':')).encode(); head += b' '*(-len(head)&3); (root/'assets'/'keeper').mkdir(exist_ok=True); (root/'assets'/'keeper'/'room.bin').write_bytes(struct.pack('<I',len(head))+head+b''.join(parts))
bpy.data.objects.remove(po,do_unlink=True)
for o,k in LAMPS: o.hide_render = False; o.data.color = TINT[k]
if 'fast' not in ARGS: bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets'/'keeper-room.blend'),compress=True)
print('WRITTEN', m, 'corners', len(G_['tri']), 'triangles', (root/'assets'/'keeper'/'room.bin').stat().st_size//1024, 'KB', 'reach', about['reach'])
