'use client';

import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signOut, updateProfile } from "firebase/auth";
import { AuthContext } from './AuthContext.jsx';
import { getFirebaseAuth } from '../../firebase/firebase.init.js';

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState()
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    useEffect(() => {
        const firebaseAuth = getFirebaseAuth();
        if (!firebaseAuth) return undefined;

        const unsubscribe = onAuthStateChanged(firebaseAuth, async (currentUser) => {
            setUser(currentUser);
            setLoading(false);
            setErrorMessage('');
        });
        return () => unsubscribe();
    }, []);


    const createUser = async (email, password) => {
        return createUserWithEmailAndPassword(getFirebaseAuth(), email, password)
    }

    const signInUser = (email, password) => {
        return signInWithEmailAndPassword(getFirebaseAuth(), email, password)
    }

    const resetPasswordByEmail = (email) => {
        return sendPasswordResetEmail(getFirebaseAuth(), email)
    }

    const signOutUser = () => {
        return signOut(getFirebaseAuth())
    }

    const updateUserProfile = (name, image) => {
        const firebaseAuth = getFirebaseAuth();
        if (name || image) {
            return updateProfile(firebaseAuth?.currentUser, {
                displayName: name && name,
                photoURL: image && image
            })
        }
        else return Promise.reject()
    }

    const authData = {
        user,
        setUser,
        loading,
        createUser,
        signInUser,
        resetPasswordByEmail,
        signOutUser,
        setErrorMessage,
        errorMessage,
        updateUserProfile
    }
    return (
        <AuthContext value={authData}>
            {children}
        </AuthContext>
    );
};

export default AuthProvider;
