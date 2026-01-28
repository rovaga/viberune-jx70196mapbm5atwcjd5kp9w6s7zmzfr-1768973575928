/**
 * AI-EDITABLE: Desert Ranch Game Implementation
 *
 * This file contains the main desert ranch game logic.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';
import type { Game } from '../../engine/Types';
import { CowboyPlayer } from './CowboyPlayer';
import { Choya } from './Choya';
import { BarrelCactus } from './BarrelCactus';
import { Horse } from './Horse';
import { Cow } from './Cow';
import { Chicken } from './Chicken';

interface SpineData {
  mesh: THREE.Mesh;
  startTime: number;
  fadeDuration: number;
}

export class RanchGame implements Game {
  private engine: Engine;
  private player: CowboyPlayer;
  private choyas: Choya[] = [];
  private barrelCacti: BarrelCactus[] = [];
  private horses: Horse[] = [];
  private cows: Cow[] = [];
  private chickens: Chicken[] = [];
  private livesUI: HTMLElement | null = null;
  private activeSpines: SpineData[] = [];
  private mountPromptUI: HTMLElement | null = null;
  private lastMountKeyState: boolean = false;
  private lastMobileJumpState: boolean = false;
  private audioContext: AudioContext | null = null;

  constructor(engine: Engine) {
    this.engine = engine;

    // Setup desert lighting (bright, warm sun)
    this.setupDesertLighting();

    // Create desert ground
    this.createDesertGround();

    // Position camera initially
    this.engine.camera.position.set(0, 5, 10);
    this.engine.camera.lookAt(0, 0, 0);

    // Create player (cowboy)
    this.player = new CowboyPlayer(engine);

    // Create choyas (dangerous cacti)
    this.createChoyas();

    // Create barrel cacti (smaller cacti)
    this.createBarrelCacti();

    // Create animals
    this.createAnimals();

    // Setup UI for lives
    this.setupLivesUI();

    // Setup mount prompt UI
    this.setupMountPromptUI();

    // Initialize audio context for sound effects
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('[RanchGame] Web Audio API not supported');
    }

    console.log('[RanchGame] Initialized');
  }

  private setupDesertLighting(): void {
    // Warm desert ambient light
    const ambient = new THREE.AmbientLight(0xfff5e1, 0.7);
    this.engine.scene.add(ambient);

    // Bright desert sun
    const directional = new THREE.DirectionalLight(0xfff5e1, 1.2);
    directional.position.set(15, 25, 10);
    directional.castShadow = true;
    directional.shadow.camera.left = -60;
    directional.shadow.camera.right = 60;
    directional.shadow.camera.top = 60;
    directional.shadow.camera.bottom = -60;
    directional.shadow.mapSize.width = 2048;
    directional.shadow.mapSize.height = 2048;
    this.engine.scene.add(directional);

    // Desert sky color
    this.engine.scene.background = new THREE.Color(0xe0f2ff);
    this.engine.scene.fog = new THREE.Fog(0xe0f2ff, 30, 100);
  }

  private createDesertGround(): void {
    // Large desert ground
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xd2b48c, // Tan desert color
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    this.engine.scene.add(ground);

    // Add some desert rocks/debris for atmosphere
    for (let i = 0; i < 30; i++) {
      const rockSize = Math.random() * 0.5 + 0.2;
      const rockGeometry = new THREE.DodecahedronGeometry(rockSize, 0);
      const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b7355,
        roughness: 0.9,
      });
      const rock = new THREE.Mesh(rockGeometry, rockMaterial);
      rock.position.set(
        (Math.random() - 0.5) * 180,
        rockSize,
        (Math.random() - 0.5) * 180
      );
      rock.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.engine.scene.add(rock);
    }
  }

  private createChoyas(): void {
    // Create choyas scattered around the desert
    const choyaPositions = [
      { x: 10, z: 5 },
      { x: -8, z: 12 },
      { x: 15, z: -10 },
      { x: -12, z: -8 },
      { x: 20, z: 15 },
      { x: -15, z: 20 },
      { x: 8, z: -15 },
      { x: -20, z: -12 },
      { x: 25, z: 8 },
      { x: -25, z: 5 },
      { x: 12, z: 25 },
      { x: -8, z: -25 },
      { x: 18, z: -20 },
      { x: -18, z: 18 },
      { x: 30, z: -15 },
    ];

    for (const pos of choyaPositions) {
      const choya = new Choya(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.choyas.push(choya);
    }
  }

  private createBarrelCacti(): void {
    // Create barrel cacti scattered around the desert (more numerous, smaller)
    const barrelCactusPositions = [
      { x: 5, z: 3 },
      { x: -5, z: 7 },
      { x: 7, z: -5 },
      { x: -7, z: -6 },
      { x: 12, z: 8 },
      { x: -12, z: 10 },
      { x: 9, z: -12 },
      { x: -9, z: -14 },
      { x: 16, z: 4 },
      { x: -16, z: 6 },
      { x: 11, z: 18 },
      { x: -11, z: -18 },
      { x: 22, z: -8 },
      { x: -22, z: 12 },
      { x: 14, z: 22 },
      { x: -14, z: -22 },
      { x: 28, z: 10 },
      { x: -28, z: -10 },
      { x: 6, z: 14 },
      { x: -6, z: -16 },
    ];

    for (const pos of barrelCactusPositions) {
      const barrelCactus = new BarrelCactus(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.barrelCacti.push(barrelCactus);
    }
  }

  private createAnimals(): void {
    // Create horses
    const horsePositions = [
      { x: 5, z: 8 },
      { x: -5, z: 10 },
      { x: 12, z: -5 },
    ];

    for (const pos of horsePositions) {
      const horse = new Horse(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.horses.push(horse);
    }

    // Create cows (half female, half male)
    const cowPositions = [
      { x: -10, z: 5 },
      { x: 8, z: -8 },
      { x: -15, z: -10 },
      { x: 15, z: 12 },
    ];

    // Ensure half are female and half are male
    const isFemaleArray = [true, true, false, false]; // First half female, second half male
    
    for (let i = 0; i < cowPositions.length; i++) {
      const pos = cowPositions[i];
      const cow = new Cow(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
        isFemale: isFemaleArray[i],
      });
      this.cows.push(cow);
    }

    // Create chickens
    const chickenPositions = [
      { x: 3, z: 3 },
      { x: -3, z: 4 },
      { x: 6, z: -3 },
      { x: -6, z: -4 },
      { x: 10, z: 2 },
      { x: -10, z: -2 },
    ];

    for (const pos of chickenPositions) {
      const chicken = new Chicken(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.chickens.push(chicken);
    }
  }

  private setupLivesUI(): void {
    // Create lives display
    this.livesUI = document.createElement('div');
    this.livesUI.id = 'lives-ui';
    this.livesUI.style.position = 'fixed';
    this.livesUI.style.top = '20px';
    this.livesUI.style.left = '20px';
    this.livesUI.style.color = '#fff';
    this.livesUI.style.fontSize = '24px';
    this.livesUI.style.fontWeight = 'bold';
    this.livesUI.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    this.livesUI.style.zIndex = '1000';
    document.body.appendChild(this.livesUI);
    this.updateLivesUI();
  }

  private updateLivesUI(): void {
    if (this.livesUI) {
      const lives = this.player.getLives();
      this.livesUI.textContent = `❤️ Vidas: ${lives}`;
      
      if (lives <= 0) {
        this.livesUI.textContent = '💀 ¡Game Over!';
        this.livesUI.style.color = '#ff0000';
      }
    }
  }

  private setupMountPromptUI(): void {
    // Create mount prompt display
    this.mountPromptUI = document.createElement('div');
    this.mountPromptUI.id = 'mount-prompt-ui';
    this.mountPromptUI.style.position = 'fixed';
    this.mountPromptUI.style.bottom = '30px';
    this.mountPromptUI.style.left = '50%';
    this.mountPromptUI.style.transform = 'translateX(-50%)';
    this.mountPromptUI.style.color = '#fff';
    this.mountPromptUI.style.fontSize = '18px';
    this.mountPromptUI.style.fontWeight = 'bold';
    this.mountPromptUI.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    this.mountPromptUI.style.zIndex = '1000';
    this.mountPromptUI.style.display = 'none';
    this.mountPromptUI.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
    this.mountPromptUI.style.padding = '8px 16px';
    this.mountPromptUI.style.borderRadius = '8px';
    document.body.appendChild(this.mountPromptUI);
  }

  private updateMountPromptUI(nearHorse: boolean, isMounted: boolean): void {
    if (!this.mountPromptUI) return;

    if (isMounted) {
      this.mountPromptUI.textContent = 'Presiona E para desmontar';
      this.mountPromptUI.style.display = 'block';
    } else if (nearHorse) {
      this.mountPromptUI.textContent = 'Presiona E para montar el caballo';
      this.mountPromptUI.style.display = 'block';
    } else {
      this.mountPromptUI.style.display = 'none';
    }
  }

  update(deltaTime: number): void {
    // Handle mounting/dismounting
    this.handleMounting();

    // Update player
    this.player.update(deltaTime);

    // Update choyas
    for (const choya of this.choyas) {
      choya.update(deltaTime);

      // Check collision with player
      const playerPos = this.player.getPosition();
      const playerRadius = this.player.getRadius();
      if (choya.checkCollision(playerPos, playerRadius)) {
        // Player takes damage
        this.player.takeDamage();
        this.updateLivesUI();
        
        // Create visual effect (spines sticking to player)
        const playerMesh = this.player.getMesh();
        const spines = choya.createSpineEffect(playerPos, playerMesh);
        const now = Date.now();
        for (const spine of spines) {
          this.activeSpines.push({
            mesh: spine,
            startTime: now,
            fadeDuration: 3000, // 3 seconds
          });
        }
      }
    }

    // Update barrel cacti
    for (const barrelCactus of this.barrelCacti) {
      barrelCactus.update(deltaTime);

      // Check collision with player
      const playerPos = this.player.getPosition();
      const playerRadius = this.player.getRadius();
      if (barrelCactus.checkCollision(playerPos, playerRadius)) {
        // Player takes damage
        this.player.takeDamage();
        this.updateLivesUI();
        
        // Create visual effect (spines sticking to player)
        const playerMesh = this.player.getMesh();
        const spines = barrelCactus.createSpineEffect(playerPos, playerMesh);
        const now = Date.now();
        for (const spine of spines) {
          this.activeSpines.push({
            mesh: spine,
            startTime: now,
            fadeDuration: 3000, // 3 seconds
          });
        }
      }
    }

    // Check collision between mounted horse and cacti
    let mountedHorse = this.player.getMountedHorse();
    if (mountedHorse) {
      const horsePos = mountedHorse.getPosition();
      const horseRadius = mountedHorse.getRadius();

      // Check collision with choyas
      for (const choya of this.choyas) {
        if (choya.checkCollision(horsePos, horseRadius)) {
          // Horse neighs and player falls off
          this.playNeighSound();
          this.player.dismountHorse();
          this.updateMountPromptUI(false, false);
          console.log('[RanchGame] Horse touched choya, player dismounted');
          mountedHorse = null; // Mark as dismounted
          break; // Only dismount once per frame
        }
      }

      // Check collision with barrel cacti (only if still mounted)
      if (mountedHorse) {
        const horsePos2 = mountedHorse.getPosition();
        const horseRadius2 = mountedHorse.getRadius();
        for (const barrelCactus of this.barrelCacti) {
          if (barrelCactus.checkCollision(horsePos2, horseRadius2)) {
            // Horse neighs and player falls off
            this.playNeighSound();
            this.player.dismountHorse();
            this.updateMountPromptUI(false, false);
            console.log('[RanchGame] Horse touched barrel cactus, player dismounted');
            break; // Only dismount once per frame
          }
        }
      }
    }

    // Update active spines (fade out over time)
    const now = Date.now();
    const playerMesh = this.player.getMesh();
    for (let i = this.activeSpines.length - 1; i >= 0; i--) {
      const spineData = this.activeSpines[i];
      const elapsed = now - spineData.startTime;
      
      if (elapsed >= spineData.fadeDuration) {
        // Remove spine
        playerMesh.remove(spineData.mesh);
        spineData.mesh.geometry.dispose();
        (spineData.mesh.material as THREE.Material).dispose();
        this.activeSpines.splice(i, 1);
      } else {
        // Fade out opacity
        const opacity = 1.0 - (elapsed / spineData.fadeDuration);
        (spineData.mesh.material as THREE.MeshStandardMaterial).opacity = opacity;
      }
    }

    // Update animals
    const mountedHorse = this.player.getMountedHorse();
    for (const horse of this.horses) {
      if (horse === mountedHorse) {
        // Horse is controlled by player, update is handled in player
        continue;
      }
      horse.update(deltaTime);
    }

    for (const cow of this.cows) {
      cow.update(deltaTime);
    }

    for (const chicken of this.chickens) {
      chicken.update(deltaTime);
    }
  }

  onResize(width: number, height: number): void {
    // Handle resize if needed
  }

  dispose(): void {
    // Clean up active spines
    const playerMesh = this.player.getMesh();
    for (const spineData of this.activeSpines) {
      playerMesh.remove(spineData.mesh);
      spineData.mesh.geometry.dispose();
      (spineData.mesh.material as THREE.Material).dispose();
    }
    this.activeSpines = [];
    
    this.player.dispose();
    
    for (const choya of this.choyas) {
      choya.dispose();
    }
    
    for (const barrelCactus of this.barrelCacti) {
      barrelCactus.dispose();
    }
    
    for (const horse of this.horses) {
      horse.dispose();
    }
    
    for (const cow of this.cows) {
      cow.dispose();
    }
    
    for (const chicken of this.chickens) {
      chicken.dispose();
    }

    if (this.livesUI) {
      document.body.removeChild(this.livesUI);
    }

    if (this.mountPromptUI) {
      document.body.removeChild(this.mountPromptUI);
    }

    console.log('[RanchGame] Disposed');
  }

  /**
   * Play a neigh sound effect when horse touches cactus
   */
  private playNeighSound(): void {
    if (!this.audioContext) return;

    try {
      // Resume audio context if suspended (required by some browsers)
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      // Create a simple neigh sound using oscillators
      const oscillator1 = this.audioContext.createOscillator();
      const oscillator2 = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      // Connect oscillators to gain node
      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Configure oscillators for a neigh-like sound
      oscillator1.type = 'sawtooth';
      oscillator1.frequency.setValueAtTime(200, this.audioContext.currentTime);
      oscillator1.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
      oscillator1.frequency.exponentialRampToValueAtTime(300, this.audioContext.currentTime + 0.3);

      oscillator2.type = 'sawtooth';
      oscillator2.frequency.setValueAtTime(150, this.audioContext.currentTime);
      oscillator2.frequency.exponentialRampToValueAtTime(350, this.audioContext.currentTime + 0.1);
      oscillator2.frequency.exponentialRampToValueAtTime(250, this.audioContext.currentTime + 0.3);

      // Envelope for the sound
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.1, this.audioContext.currentTime + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);

      // Start and stop oscillators
      oscillator1.start(this.audioContext.currentTime);
      oscillator2.start(this.audioContext.currentTime);
      oscillator1.stop(this.audioContext.currentTime + 0.4);
      oscillator2.stop(this.audioContext.currentTime + 0.4);
    } catch (error) {
      console.warn('[RanchGame] Failed to play neigh sound:', error);
    }
  }

  private handleMounting(): void {
    const input = this.engine.input;
    const mobileInput = this.engine.mobileInput;
    const isMobile = mobileInput.isMobileControlsActive();
    
    // Check for mount/dismount input (E key or mobile jump button)
    let mountKeyPressed: boolean;
    let mountKeyJustPressed: boolean;
    
    if (isMobile) {
      // On mobile, use jump button for mounting
      const currentJumpState = mobileInput.isJumpPressed();
      mountKeyJustPressed = currentJumpState && !this.lastMobileJumpState;
      this.lastMobileJumpState = currentJumpState;
      mountKeyPressed = currentJumpState;
    } else {
      // On desktop, use E key
      mountKeyPressed = input.isKeyPressed('KeyE');
      mountKeyJustPressed = mountKeyPressed && !this.lastMountKeyState;
      this.lastMountKeyState = mountKeyPressed;
    }

    const playerPos = this.player.getPosition();
    const playerRadius = this.player.getRadius();
    const isMounted = this.player.isMounted();

    if (isMounted) {
      // Check for dismount
      if (mountKeyJustPressed) {
        this.player.dismountHorse();
        this.updateMountPromptUI(false, false);
      } else {
        this.updateMountPromptUI(false, true);
      }
    } else {
      // Check if player is near any horse
      let nearHorse: Horse | null = null;
      for (const horse of this.horses) {
        if (horse.canMount(playerPos, playerRadius)) {
          nearHorse = horse;
          break;
        }
      }

      if (nearHorse) {
        this.updateMountPromptUI(true, false);
        // Mount the horse when E is pressed
        if (mountKeyJustPressed) {
          this.player.mountHorse(nearHorse);
          this.updateMountPromptUI(false, true);
        }
      } else {
        this.updateMountPromptUI(false, false);
      }
    }
  }
}
