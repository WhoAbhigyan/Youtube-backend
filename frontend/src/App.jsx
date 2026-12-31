import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

import Layout from "./components/Layout";
import { ProtectedRoute, PublicRoute } from "./components/RouteGuards";
import NotFound from "./pages/NotFound";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import WatchVideo from "./pages/WatchVideo";
import UploadVideo from "./pages/UploadVideo";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Channel from "./pages/Channel";
import Playlists from "./pages/Playlists";
import PlaylistDetail from "./pages/PlaylistDetail";
import Subscriptions from "./pages/Subscriptions";
import LikedVideos from "./pages/LikedVideos";
import History from "./pages/History";
import Community from "./pages/Community";

const App = () => (
    <BrowserRouter>
        <Routes>
            {/* Public routes: no login required */}
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/watch/:videoId" element={<WatchVideo />} />
                <Route path="/channel/:username" element={<Channel />} />
            </Route>

            {/* Protected routes: login required */}
            <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                    <Route path="/upload" element={<UploadVideo />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/playlists" element={<Playlists />} />
                    <Route path="/playlist/:playlistId" element={<PlaylistDetail />} />
                    <Route path="/subscriptions" element={<Subscriptions />} />
                    <Route path="/liked" element={<LikedVideos />} />
                    <Route path="/history" element={<History />} />
                    <Route path="/community" element={<Community />} />
                </Route>
            </Route>

            {/* Authentication pages */}
            <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
        </Routes>

        <Analytics />
        <SpeedInsights />
    </BrowserRouter>
);

export default App;
