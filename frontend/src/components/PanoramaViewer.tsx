import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PanoramaViewerProps {
  imageUrl: string;
}

const PanoramaViewer: React.FC<PanoramaViewerProps> = ({ imageUrl }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sphereRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;

    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;

    // Touch handling for mobile
    let lastTouchDistance = 0;

    // Detect if we're on mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    const handleMouseDown = (event: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: event.clientX, y: event.clientY };
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging) return;

      const deltaX = event.clientX - previousMousePosition.x;
      const deltaY = event.clientY - previousMousePosition.y;

      targetRotationY += deltaX * 0.005;
      targetRotationX += deltaY * 0.005;

      targetRotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetRotationX));

      previousMousePosition = { x: event.clientX, y: event.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    // Touch event handlers for mobile
    const handleTouchStart = (event: TouchEvent) => {
      event.preventDefault();
      if (event.touches.length === 1) {
        isDragging = true;
        previousMousePosition = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY
        };
      } else if (event.touches.length === 2) {
        isDragging = false;
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        lastTouchDistance = Math.sqrt(dx * dx + dy * dy);
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      event.preventDefault();
      if (event.touches.length === 1 && isDragging) {
        const deltaX = event.touches[0].clientX - previousMousePosition.x;
        const deltaY = event.touches[0].clientY - previousMousePosition.y;

        targetRotationY += deltaX * 0.005;
        targetRotationX += deltaY * 0.005;

        targetRotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetRotationX));

        previousMousePosition = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY
        };
      } else if (event.touches.length === 2) {
        const dx = event.touches[0].clientX - event.touches[1].clientX;
        const dy = event.touches[0].clientY - event.touches[1].clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (lastTouchDistance > 0) {
          const scale = distance / lastTouchDistance;
          const newFov = camera.fov / scale;
          camera.fov = Math.max(30, Math.min(100, newFov));
          camera.updateProjectionMatrix();
        }

        lastTouchDistance = distance;
      }
    };

    const handleTouchEnd = (event: TouchEvent) => {
      event.preventDefault();
      if (event.touches.length === 0) {
        isDragging = false;
        lastTouchDistance = 0;
      }
    };

    // Device orientation for gyroscope control (mobile only)
    let gyroEnabled = false;
    let gamma = 0; // left-right tilt
    let beta = 0; // front-back tilt

    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (!isMobile || !gyroEnabled) return;

      gamma = (event.gamma || 0) * 0.01;
      beta = (event.beta || 0) * 0.01;

      // Only update if we're not dragging
      if (!isDragging) {
        targetRotationY = gamma;
        targetRotationX = beta;
      }
    };

    // Enable gyroscope if available and on mobile
    const enableGyroscope = () => {
      if (!isMobile) return;

      if (typeof DeviceOrientationEvent !== 'undefined') {
        if ((DeviceOrientationEvent as any).requestPermission) {
          (DeviceOrientationEvent as any).requestPermission()
            .then((permission: string) => {
              if (permission === 'granted') {
                window.addEventListener('deviceorientation', handleDeviceOrientation);
                gyroEnabled = true;
              }
            })
            .catch(console.error);
        } else {
          window.addEventListener('deviceorientation', handleDeviceOrientation);
          gyroEnabled = true;
        }
      }
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const zoomFactor = 1 + (event.deltaY * -0.001);
      camera.fov = Math.max(30, Math.min(100, camera.fov * zoomFactor));
      camera.updateProjectionMatrix();
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('mouseup', handleMouseUp);
    renderer.domElement.addEventListener('wheel', handleWheel);

    // Touch events for mobile
    renderer.domElement.addEventListener('touchstart', handleTouchStart, { passive: false });
    renderer.domElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', handleTouchEnd, { passive: false });

    // Enable gyroscope on mobile
    enableGyroscope();

    const animate = () => {
      requestAnimationFrame(animate);

      currentRotationX += (targetRotationX - currentRotationX) * 0.1;
      currentRotationY += (targetRotationY - currentRotationY) * 0.1;

      if (sphereRef.current) {
        sphereRef.current.rotation.x = currentRotationX;
        sphereRef.current.rotation.y = currentRotationY;
      }

      renderer.render(scene, camera);
    };

    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    animate();

    return () => {
      renderer.domElement.removeEventListener('mousedown', handleMouseDown);
      renderer.domElement.removeEventListener('mousemove', handleMouseMove);
      renderer.domElement.removeEventListener('mouseup', handleMouseUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.domElement.removeEventListener('touchstart', handleTouchStart);
      renderer.domElement.removeEventListener('touchmove', handleTouchMove);
      renderer.domElement.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', handleResize);
      if (gyroEnabled) {
        window.removeEventListener('deviceorientation', handleDeviceOrientation);
      }

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (!imageUrl || !sceneRef.current) return;

    const loader = new THREE.TextureLoader();
    loader.load(imageUrl, (texture) => {
      if (sphereRef.current) {
        sceneRef.current?.remove(sphereRef.current);
      }

      const geometry = new THREE.SphereGeometry(500, 60, 40);
      geometry.scale(-1, 1, 1);

      const material = new THREE.MeshBasicMaterial({
        map: texture
      });

      const sphere = new THREE.Mesh(geometry, material);
      sceneRef.current?.add(sphere);
      sphereRef.current = sphere;
    });
  }, [imageUrl]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden'
      }}
    />
  );
};

export default PanoramaViewer;
