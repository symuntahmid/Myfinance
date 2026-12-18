"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { ACCENT_KEY, isAccent, type Accent } from "@/app/data/themes";


type Theme = "light" | "dark";


type ThemeContextType = {

  theme: Theme;

  toggleTheme: () => void;

  setTheme: (theme: Theme) => void;

  accent: Accent;

  setAccent: (accent: Accent) => void;

};



const ThemeContext =
  createContext<ThemeContextType | undefined>(
    undefined
  );



const STORAGE_KEY =
  "myfinance-theme";





function applyAccent(value: Accent) {

  const root =
    document.documentElement;

  if(value === "forest"){

    root.removeAttribute("data-accent");

  } else {

    root.setAttribute(
      "data-accent",
      value
    );

  }

}





function applyTheme(
  value: Theme
) {

  const root =
    document.documentElement;


  if(value === "dark"){

    root.classList.add(
      "dark"
    );

  } else {

    root.classList.remove(
      "dark"
    );

  }

}





export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {


  const [theme,setThemeState] =
    useState<Theme>("light");


  const [accent,setAccentState] =
    useState<Accent>("forest");


  const [mounted,setMounted] =
    useState(false);




  /* ===============================
     LOAD SAVED THEME
  =============================== */


  useEffect(()=>{


    const saved =
      localStorage.getItem(
        STORAGE_KEY
      ) as Theme | null;



    const currentTheme =
      saved ?? "light";



    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: sync state on mount/prop change
    setThemeState(
      currentTheme
    );


    applyTheme(
      currentTheme
    );


    const savedAccent =
      localStorage.getItem(
        ACCENT_KEY
      );

    const currentAccent: Accent =
      isAccent(savedAccent)
      ? savedAccent
      : "forest";

    setAccentState(
      currentAccent
    );

    applyAccent(
      currentAccent
    );


    setMounted(true);


  },[]);







  /* ===============================
     CHANGE THEME
  =============================== */


  const setTheme = (
    value: Theme
  ) => {


    setThemeState(
      value
    );


    localStorage.setItem(
      STORAGE_KEY,
      value
    );


    applyTheme(
      value
    );


  };







  /* ===============================
     COLOUR THEME
  =============================== */


  const setAccent = (
    value: Accent
  ) => {

    setAccentState(
      value
    );

    try {

      localStorage.setItem(
        ACCENT_KEY,
        value
      );

    } catch {
      /* the colour still changes for now */
    }

    applyAccent(
      value
    );

  };







  /* ===============================
     TOGGLE
  =============================== */


  const toggleTheme = () => {


    setTheme(

      theme === "light"
      ? "dark"
      : "light"

    );


  };







  if(!mounted){

    return null;

  }






  return (

    <ThemeContext.Provider

      value={{
        theme,
        toggleTheme,
        setTheme,
        accent,
        setAccent,
      }}

    >

      {children}

    </ThemeContext.Provider>

  );

}







export function useTheme(){


  const context =
    useContext(
      ThemeContext
    );



  if(!context){

    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );

  }


  return context;


}