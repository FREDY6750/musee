
class FileUploader {
    constructor() {
      this.maxFileSize = 50 * 1024 * 1024; // 50MB
      this.allowedAudioTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg'];
      this.allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      this.allowedModelTypes = ['model/gltf-binary', 'application/octet-stream'];
    }
  
    validateFile(file, type) {
      console.log('📁 Validation fichier:', {
        name: file.name,
        type: file.type,
        size: file.size,
        expectedType: type
      });
  
      // Vérifier la taille
      if (file.size > this.maxFileSize) {
        throw new Error(`Fichier trop volumineux. Maximum: ${this.maxFileSize / 1024 / 1024}MB`);
      }
  
      // Fichier vide
      if (file.size === 0) {
        throw new Error('Le fichier est vide');
      }
  
      const fileName = file.name.toLowerCase();
  
      // Validation par TYPE
      if (type === 'audio') {
        const audioExtensions = ['.mp3', '.wav', '.ogg', '.m4a', '.aac'];
        const hasValidExtension = audioExtensions.some(ext => fileName.endsWith(ext));
        
        if (!hasValidExtension) {
          throw new Error(`Extension audio non supportée. Utilisez: ${audioExtensions.join(', ')}`);
        }
        
        console.log('✅ Audio validé');
        return true;
      }
  
      if (type === 'image') {
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        const hasValidExtension = imageExtensions.some(ext => fileName.endsWith(ext));
        
        if (!hasValidExtension) {
          throw new Error(`Extension image non supportée. Utilisez: ${imageExtensions.join(', ')}`);
        }
        
        console.log('✅ Image validée');
        return true;
      }
  
      if (type === 'model') {
        const modelExtensions = ['.glb', '.gltf'];
        const hasValidExtension = modelExtensions.some(ext => fileName.endsWith(ext));
        
        if (!hasValidExtension) {
          throw new Error(`Extension 3D non supportée. Utilisez: ${modelExtensions.join(', ')}`);
        }
        
        // GLB peut avoir un MIME type vide, bizarre ou "application/octet-stream"
        // On accepte TOUT tant que l'extension est correcte
        console.log('✅ Modèle 3D validé (extension .glb/.gltf détectée)');
        return true;
      }
  
      throw new Error('Type de fichier non reconnu');
    }
  
    async uploadAudioFile(file, artifactId) {
      console.log('🎵 Upload audio:', file.name);
      this.validateFile(file, 'audio');
      
      return {
        file,
        artifactId,
        type: 'audio',
        name: file.name
      };
    }
  
    async uploadImageFile(file, artifactId) {
      console.log('🖼️ Upload image:', file.name);
      this.validateFile(file, 'image');
      
      return {
        file,
        artifactId,
        type: 'image',
        name: file.name
      };
    }
  
    async uploadModelFile(file, artifactId) {
      console.log('📦 Upload modèle 3D:', file.name);
      this.validateFile(file, 'model');
      
      return {
        file,
        artifactId,
        type: 'model',
        name: file.name
      };
    }
  
    // Convertir un fichier en base64
    async fileToBase64(file) {
      console.log('🔄 Conversion en Base64:', file.name);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          console.log('✅ Base64 créé, taille:', reader.result.length, 'caractères');
          resolve(reader.result);
        };
        reader.onerror = (error) => {
          console.error('❌ Erreur conversion Base64:', error);
          reject(error);
        };
        reader.readAsDataURL(file);
      });
    }
  
    // Convertir un fichier en URL Object (pour preview rapide)
    async fileToObjectURL(file) {
      console.log('🔗 Création Object URL:', file.name);
      const url = URL.createObjectURL(file);
      console.log('✅ Object URL créé:', url);
      return url;
    }
  
    // Créer une miniature d'image
    async createThumbnail(imageFile, maxWidth = 300, maxHeight = 300) {
      console.log('🖼️ Création miniature de:', imageFile.name);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
  
            if (width > height) {
              if (width > maxWidth) {
                height *= maxWidth / width;
                width = maxWidth;
              }
            } else {
              if (height > maxHeight) {
                width *= maxHeight / height;
                height = maxHeight;
              }
            }
  
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
  
            canvas.toBlob((blob) => {
              console.log('✅ Miniature créée:', width, 'x', height);
              resolve(blob);
            }, 'image/jpeg', 0.8);
          };
          img.onerror = (error) => {
            console.error('❌ Erreur chargement image:', error);
            reject(error);
          };
          img.src = e.target.result;
        };
        reader.onerror = (error) => {
          console.error('❌ Erreur lecture fichier:', error);
          reject(error);
        };
        reader.readAsDataURL(imageFile);
      });
    }
  
    // Obtenir des infos sur le fichier
    getFileInfo(file) {
      return {
        name: file.name,
        size: file.size,
        sizeFormatted: this.formatFileSize(file.size),
        type: file.type || 'inconnu',
        extension: file.name.split('.').pop().toLowerCase(),
        lastModified: new Date(file.lastModified)
      };
    }
  
    // Formater la taille du fichier
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
  }
  
  const fileUploader = new FileUploader();
  export default fileUploader;
  
  