// One 3D "world" canvas with the shared cinematic pipeline (ACES tone mapping, fog, shadows,
// camera rig, post FX). Scenes only provide the world content, a Shot and post parameters.
import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {getInputProps, useVideoConfig} from "remotion";
import * as THREE from 'three';
import {CameraRig, poseAt, type Shot} from './camera';
import {CinePost, type PostParams} from './post';

export const SceneCanvas: React.FC<{
	t: number;
	shot: Shot;
	post: Omit<PostParams, 'focus'> & {focus?: number};
	background?: string;
	fog?: [color: string, density: number];
	exposure?: number;
	children: React.ReactNode;
}> = ({t, shot, post, background = '#05060c', fog, exposure = 1.0, children}) => {
	const {width, height} = useVideoConfig();
	const pose = poseAt(shot, t);
	const focus = post.focus ?? pose.pos.distanceTo(pose.target);
	return (
		<ThreeCanvas
			width={width}
			height={height}
			camera={{fov: 35, near: 0.05, far: 400, position: [0, 0, 30]}}
			gl={{antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false}}
			onCreated={({gl}) => {
				gl.toneMapping = THREE.ACESFilmicToneMapping;
				gl.toneMappingExposure = exposure;
				gl.outputColorSpace = THREE.SRGBColorSpace;
				gl.localClippingEnabled = true;
			}}
		>
			<color attach="background" args={[background]} />
			{fog ? <fogExp2 attach="fog" args={[fog[0], fog[1]]} /> : null}
			<CameraRig shot={shot} t={t} />
			{children}
			{getInputProps().nopost ? null : <CinePost {...post} focus={focus} />}
		</ThreeCanvas>
	);
};
