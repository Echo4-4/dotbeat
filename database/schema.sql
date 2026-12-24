-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.artists (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name text,
  image_url text,
  CONSTRAINT artists_pkey PRIMARY KEY (id)
);
CREATE TABLE public.songs (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  title text,
  genre text,
  duration bigint,
  audio_url text,
  cover_url text,
  artists_id bigint,
  CONSTRAINT songs_pkey PRIMARY KEY (id),
  CONSTRAINT songs_artists_id_fkey FOREIGN KEY (artists_id) REFERENCES public.artists(id)
);
CREATE TABLE public.user_settings (
  user_id uuid DEFAULT auth.uid() UNIQUE,
  theme text DEFAULT 'dark'::text,
  audio_quality text DEFAULT 'high'::text,
  crossfade integer DEFAULT 4,
  autoplay boolean DEFAULT true,
  normalize boolean DEFAULT true,
  explicit boolean DEFAULT true,
  gapless boolean DEFAULT true,
  data_saver boolean DEFAULT false,
  private_session boolean DEFAULT false,
  show_activity boolean DEFAULT true,
  public_playlists boolean DEFAULT true,
  share_listening boolean DEFAULT true,
  notify_releases boolean DEFAULT true,
  notify_follows boolean DEFAULT true,
  notify_events boolean DEFAULT true,
  notify_email boolean DEFAULT false,
  language text DEFAULT 'English'::text,
  CONSTRAINT user_settings_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.playlists (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name text NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  CONSTRAINT playlists_pkey PRIMARY KEY (id),
  CONSTRAINT playlists_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.playlist_songs (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  playlist_id bigint NOT NULL,
  song_id bigint NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  CONSTRAINT playlist_songs_pkey PRIMARY KEY (id),
  CONSTRAINT playlist_songs_playlist_id_fkey FOREIGN KEY (playlist_id) REFERENCES public.playlists(id),
  CONSTRAINT playlist_songs_song_id_fkey FOREIGN KEY (song_id) REFERENCES public.songs(id),
  CONSTRAINT playlist_songs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.liked_songs (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  song_id bigint NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  CONSTRAINT liked_songs_pkey PRIMARY KEY (id),
  CONSTRAINT liked_songs_song_id_fkey FOREIGN KEY (song_id) REFERENCES public.songs(id),
  CONSTRAINT liked_songs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.listening_history (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  played_at timestamp with time zone NOT NULL DEFAULT now(),
  song_id bigint NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  CONSTRAINT listening_history_pkey PRIMARY KEY (id),
  CONSTRAINT listening_history_song_id_fkey FOREIGN KEY (song_id) REFERENCES public.songs(id),
  CONSTRAINT listening_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.profiles (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  display_name text,
  handle text UNIQUE,
  city text,
  bio text,
  avatar_color text,
  plan text DEFAULT 'free'::text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (user_id),
  CONSTRAINT profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.rooms (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  host_user_id uuid DEFAULT auth.uid(),
  name text,
  current_song_id bigint,
  playback_position integer DEFAULT 0,
  is_playing boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT rooms_pkey PRIMARY KEY (id),
  CONSTRAINT rooms_host_user_id_fkey FOREIGN KEY (host_user_id) REFERENCES auth.users(id),
  CONSTRAINT rooms_current_song_id_fkey FOREIGN KEY (current_song_id) REFERENCES public.songs(id)
);
CREATE TABLE public.room_members (
  room_id bigint NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  joined_at timestamp with time zone DEFAULT now(),
  CONSTRAINT room_members_pkey PRIMARY KEY (room_id, user_id),
  CONSTRAINT room_members_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.rooms(id),
  CONSTRAINT room_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.room_messages (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  room_id bigint,
  user_id uuid DEFAULT auth.uid(),
  message text,
  sent_at timestamp with time zone DEFAULT now(),
  CONSTRAINT room_messages_pkey PRIMARY KEY (id),
  CONSTRAINT room_messages_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.rooms(id),
  CONSTRAINT room_messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
