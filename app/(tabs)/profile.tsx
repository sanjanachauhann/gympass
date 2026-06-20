import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import {
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


  
  export default function Profile() {
    const logout = async () => {
        await AsyncStorage.removeItem('token');
      
        router.replace('/login');
      };

    return (
      <ScrollView
        style={{
          flex: 1,
          backgroundColor: '#050505',
        }}
        showsVerticalScrollIndicator={false}
      >
        <SafeAreaView style={{ paddingHorizontal: 20 }}>
          
          {/* HEADER */}
          <View style={{ marginTop: 10 }}>
            <Text
              style={{
                color: 'white',
                fontSize: 34,
                fontWeight: 'bold',
              }}
            >
              Profile
            </Text>
  
            <Text
              style={{
                color: '#777',
                marginTop: 8,
                fontSize: 15,
              }}
            >
              Manage your personal information
            </Text>
          </View>
  
          {/* PROFILE CARD */}
          <View
            style={{
              marginTop: 30,
              backgroundColor: '#111',
              borderRadius: 32,
              padding: 24,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.05)',
            }}
          >
            {/* PROFILE TOP */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              {/* PROFILE IMAGE */}
              <View
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 45,
                  overflow: 'hidden',
                  borderWidth: 2,
                  borderColor: '#00F5D4',
                }}
              >
                <Image
                  source={{
                    uri: 'https://i.pravatar.cc/300',
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                />
              </View>
  
              {/* USER INFO */}
              <View style={{ marginLeft: 18 }}>
                <Text
                  style={{
                    color: 'white',
                    fontSize: 24,
                    fontWeight: '700',
                  }}
                >
                  Sanjana
                </Text>
  
                <Text
                  style={{
                    color: '#777',
                    marginTop: 6,
                    fontSize: 14,
                  }}
                >
                  Premium Member
                </Text>
                {/* CHANGE PHOTO */}
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={{
                    marginTop: 14,
                    backgroundColor:
                      'rgba(0,245,212,0.12)',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    alignSelf: 'flex-start',
                  }}
                >
                  <Ionicons
                    name="camera"
                    size={16}
                    color="#00F5D4"
                  />
  
                  <Text
                    style={{
                      color: '#00F5D4',
                      fontWeight: '600',
                      marginLeft: 8,
                    }}
                  >
                    Change Photo
                  </Text>
                </TouchableOpacity>
                {/* LOGOUT BUTTON */}
<TouchableOpacity
  onPress={logout}
  activeOpacity={0.85}
  style={{
    marginTop: 12,
    backgroundColor: 'rgba(255,77,77,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,77,77,0.15)',
  }}
>
  <Ionicons
    name="log-out-outline"
    size={16}
    color="#FF4D4D"
  />

  <Text
    style={{
      color: '#FF4D4D',
      fontWeight: '600',
      marginLeft: 8,
    }}
  >
    Logout
  </Text>
</TouchableOpacity>
              </View>
              </View>  
            {/* FORM */}
            <View style={{ marginTop: 35 }}>
              
              {/* NAME */}
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    color: '#777',
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Full Name
                </Text>
  
                <View
                  style={{
                    backgroundColor: '#181818',
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color="#00F5D4"
                  />
  
                  <TextInput
                    defaultValue="Sanjana Chauhan"
                    placeholder="Enter name"
                    placeholderTextColor="#777"
                    style={{
                      flex: 1,
                      color: 'white',
                      marginLeft: 14,
                      fontSize: 16,
                    }}
                  />
                  
                </View>
                
              </View>
  
              {/* EMAIL */}
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    color: '#777',
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Email Address
                </Text>
  
                <View
                  style={{
                    backgroundColor: '#181818',
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color="#00F5D4"
                  />
  
                  <TextInput
                    defaultValue="sanjana@email.com"
                    placeholder="Enter email"
                    placeholderTextColor="#777"
                    keyboardType="email-address"
                    style={{
                      flex: 1,
                      color: 'white',
                      marginLeft: 14,
                      fontSize: 16,
                    }}
                  />
                </View>
              </View>
  
              {/* PHONE */}
              <View>
                <Text
                  style={{
                    color: '#777',
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Phone Number
                </Text>
  
                <View
                  style={{
                    backgroundColor: '#181818',
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Ionicons
                    name="call-outline"
                    size={20}
                    color="#00F5D4"
                  />
  
                  <TextInput
                    defaultValue="+91 9876543210"
                    placeholder="Enter phone"
                    placeholderTextColor="#777"
                    keyboardType="phone-pad"
                    style={{
                      flex: 1,
                      color: 'white',
                      marginLeft: 14,
                      fontSize: 16,
                    }}
                  />
                </View>
              </View>
            </View>
  
            {/* SAVE BUTTON */}
            <TouchableOpacity
              activeOpacity={0.85}
              style={{
                marginTop: 34,
                backgroundColor: '#00F5D4',
                paddingVertical: 18,
                borderRadius: 22,
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row',
              }}
            >
              <Ionicons
                name="save-outline"
                size={20}
                color="#050505"
              />
  
              <Text
                style={{
                  color: '#050505',
                  fontWeight: 'bold',
                  fontSize: 16,
                  marginLeft: 10,
                }}
              >
                Save Changes
              </Text>
            </TouchableOpacity>
  
            {/* DELETE ACCOUNT */}
            <TouchableOpacity
              activeOpacity={0.85}
              style={{
                marginTop: 18,
                backgroundColor: 'rgba(255,0,0,0.12)',
                paddingVertical: 18,
                borderRadius: 22,
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'row',
                borderWidth: 1,
                borderColor: 'rgba(255,0,0,0.15)',
              }}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color="#FF4D4D"
              />
  
              <Text
                style={{
                  color: '#FF4D4D',
                  fontWeight: 'bold',
                  fontSize: 16,
                  marginLeft: 10,
                }}
              >
                Delete Account
              </Text>
            </TouchableOpacity>
          </View>
  
          <View style={{ height: 120 }} />
        </SafeAreaView>
      </ScrollView>
    );
  }