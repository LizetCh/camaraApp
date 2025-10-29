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

export default function CameraGalleryApp (){

  //Crear varios states para cintrolar la App
  const [permission, requestPermission] = useCameraPermissions()
  const [hasGalleryPermission, setHasGalleryPermission] = useState(null)
  const [facing, setFacing] = useState('back')
  const [capturedImage, setCapturedImage] = useState(null)
  const [showCamera, setShowCamera] = useState(false)
  const cameraRef = useRef(null)

  useEffect(()=> {
    requestGalleryPermission()
  }, [])

  const requestGalleryPermission = async () => {
    const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync()
    setHasGalleryPermission(galleryStatus === 'granted')

    if (galleryStatus !== 'granted') {
      Alert.alert(
        'Permiso denegado',
        'Se necesita acceso a la galeria del telefono para usar esta funcion'
      )
    }
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        })
        setCapturedImage(photo.url)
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

            {/* Falta tomar foto y Cerrar */}
          </View>
        </CameraView>
      </View>
    )
  }

}

const styles = StyleSheet.create({
  container: {
    flex:1
  }
})

