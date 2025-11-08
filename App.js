import React, {useState, useEffect, useRef} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert
} from 'react-native'
import {CameraView, useCameraPermissions} from 'expo-camera'
import * as ImagePicker from 'expo-image-picker'
import * as MediaLibrary from 'expo-media-library'

//import { clear } from "react-native/types_generated/Libraries/LogBox/Data/LogBoxData";

export default function CameraGalleryApp (){

  //Crear varios states para cintrolar la App
  const [permission, requestPermission] = useCameraPermissions()
  const [hasGalleryPermission, setHasGalleryPermission] = useState(null)
  const [facing, setFacing] = useState('back')
  const [capturedImage, setCapturedImage] = useState(null)
  const [showCamera, setShowCamera] = useState(false)
  const cameraRef = useRef(null)
  const [hasMediaPermission, setHasMediaPermission] = MediaLibrary.usePermissions();


  useEffect(()=> {
    requestGalleryPermission()
    requestMediaPermission()
  }, [])

  const requestGalleryPermission = async () => {
    const {status} = await ImagePicker.requestMediaLibraryPermissionsAsync()
    setHasGalleryPermission(status === 'granted')

    if (status !== 'granted') {
      Alert.alert(
        'Permiso denegado',
        'Se necesita acceso a la galeria del telefono para usar esta funcion'
      )
    }
  }

  const requestMediaPermission = async () => {
    const {status} = await MediaLibrary.requestPermissionsAsync()
    setHasMediaPermission(status === 'granted')
    
    if (status !== 'granted') {
      Alert.alert(
        'Permiso denegado',
        'Se necesita acceso a la galeria del telefono para guardar imagenes'
      )
    }
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        })
        setCapturedImage(photo.uri)
        setShowCamera(false)
      } catch (error) {
        Alert.alert('Error', 'No se pudo tomar la foto')
        console.log(error)
      }
    }
  }

  const pickImageFromGallery = async () => {
    if (!hasGalleryPermission) {
      Alert.alert('Error', 'No tienes permiso para acceder a la galeria')
      return
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8
      })
      
      if(!result.canceled) {
        setCapturedImage(result.assets[0].uri)
      }
    } catch (error) {
       Alert.alert('Error', 'No se pudo seleccionar la foto')
        console.log(error)
    }
  }

  const togleCameraFacing = () => {
    setFacing(current => current === 'back' ? 'front' : 'back')
  }

  const saveImageToGallery = async () => {
    if (!hasMediaPermission) {
      Alert.alert('Error', 'No tienes permiso para guardar en la galeria')
      return
    }
    
    try {
      await MediaLibrary.createAssetAsync(capturedImage)
      Alert.alert('Éxito', 'Imagen guardada en la galería')
      setCapturedImage(null)
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la imagen')
      console.log(error)
    }
  }

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text>Solicitando permisos...</Text>
      </View>
    )
  }

  if(!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>
          No se ha concedido acceso a la camara
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Solicitar acceso a la camara</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (showCamera) {
    return (
      <View style={styles.fullscreen}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.cameraButtonContainer}>
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={togleCameraFacing}
            >
              <Text style={styles.cameraButtonText}>Voltear</Text>
            </TouchableOpacity>

            {/* Boton para tomar la foto */}
            <TouchableOpacity
              style={styles.captureButton}
              onPress={takePicture}>
                <View style={styles.captureButtonInner} />
            </TouchableOpacity>

            {/* Boton para cerrar la camara */}
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={() => setShowCamera(false)}
            >
              <Text style={styles.cameraButtonText}>Cerrar</Text>

            </TouchableOpacity>

          </View>
        </CameraView>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cámara y Galería</Text>

      {capturedImage && (
        <Image source ={{uri: capturedImage}} style={styles.preview} />
      )}
      
      <TouchableOpacity 
        style={styles.button}
        onPress={()=> setShowCamera(true)}>
          <Text style={styles.buttonText}>📷 Abrir Cámara</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button}
        onPress={pickImageFromGallery}>
          <Text style={styles.buttonText}>🖼️ Abrir Galería</Text>
      </TouchableOpacity>

      {capturedImage && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => saveImageToGallery()}>
          <Text style={styles.buttonText}>💾 Guardar Imagen</Text>
        </TouchableOpacity>
      )}

      {capturedImage && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => setCapturedImage(null)}>
          <Text style={styles.buttonText}> 🧹 Limpiar Imagen</Text>
        </TouchableOpacity>
      )}

    </View>
  )


}

const styles = StyleSheet.create({
  container: {
    flex:1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },

  fullscreen: {
    flex:1
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333'
  },

  text: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666'
  },
  
  button: {
    backgroundColor: '#007aff',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    marginVertical: 10,
    minWidth: 210,
    alignItems: 'center'
  },

  clearButton: {
    backgroundColor: '#ff3b30',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    minWidth: 210,
    alignItems: 'center',
    marginVertical: 10
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },

  preview: {
    width: 300,
    height: 300,
    borderRadius: 10,
    marginBottom: 20,
  },
  camera: {
    flex: 1,
  },
  cameraButtonContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingBottom: 40,
  },
  cameraButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cameraButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(0,0,0,0.3)',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  



})

