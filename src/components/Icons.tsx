import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { ThemeTokens } from '../theme/theme';

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function BoltIcon({
  size = 16,
  color = '#F2A541',
  filled = true,
  strokeWidth = 2.2,
}: IconProps & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"
        fill={filled ? color : 'none'}
        stroke={filled ? 'none' : color}
        strokeWidth={filled ? 0 : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MapPinIcon({
  size = 18,
  color = '#F2A541',
  strokeWidth = 2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="12"
        cy="10"
        r="3"
        stroke={color}
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
}

export function MoonIcon({
  size = 15,
  color = '#F2A541',
  strokeWidth = 2.1,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SunIcon({
  size = 15,
  color = '#A85F0A',
  strokeWidth = 2.1,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function RadiusIcon({
  size = 14,
  color = '#F2A541',
  strokeWidth = 2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}

export function ListIcon({
  size = 15,
  color = '#1A1410',
  strokeWidth = 2.4,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function MapIcon({
  size = 15,
  color = '#8B8179',
  strokeWidth = 2.2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="m9 4-6 3v13l6-3 6 3 6-3V4l-6 3-6-3Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 4v13M15 7v13"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ClockIcon({
  size = 13,
  color = '#7D736A',
  strokeWidth = 2.2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M12 7v5l3 2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ChevronDownIcon({
  size = 14,
  color = '#8B8179',
  strokeWidth = 2.5,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="m6 9 6 6 6-6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronLeftIcon({
  size = 18,
  color = '#F6F1EA',
  strokeWidth = 2.3,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="m15 18-6-6 6-6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShareIcon({
  size = 17,
  color = '#F6F1EA',
  strokeWidth = 2.1,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 3v13M8 7l4-4 4 4"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function NavigationIcon({
  size = 17,
  color = '#1A1410',
  strokeWidth = 2.4,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 11l19-9-9 19-2-8-8-2Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CrosshairIcon({
  size = 19,
  color = '#F2A541',
  strokeWidth = 2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="7" stroke={color} strokeWidth={strokeWidth} />
      <Circle cx="12" cy="12" r="2.2" fill={color} />
      <Path
        d="M12 2v3M12 19v3M2 12h3M19 12h3"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function DrinkIcon({
  size = 13,
  color = '#F2A541',
  strokeWidth = 2.2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 3h12l-1 7a5 5 0 0 1-10 0L6 3ZM12 15v6M8 21h8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function FoodIcon({
  size = 13,
  color = '#F2A541',
  strokeWidth = 2.2,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 10h16M4 14h16M5 10a7 7 0 0 1 14 0M5 14a7 7 0 0 0 14 0"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function RadarOnboardingGraphic() {
  return (
    <Svg width={300} height={240} viewBox="0 0 300 240" fill="none">
      <Circle cx="150" cy="126" r="112" stroke="#241E19" strokeWidth="1.5" />
      <Circle cx="150" cy="126" r="76" stroke="#2E2721" strokeWidth="1.5" />
      <Circle cx="150" cy="126" r="40" stroke="#3A3129" strokeWidth="1.5" />
      <Circle
        cx="150"
        cy="126"
        r="112"
        stroke="#F2A541"
        strokeWidth="1.5"
        strokeDasharray="3 9"
        opacity={0.55}
      />

      <G>
        <Circle cx="95" cy="92" r="15" fill="#F2A541" />
        <Path
          d="M89 92h12M89 87h12M89 97h8"
          stroke="#1A1410"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </G>
      <G>
        <Circle cx="216" cy="150" r="15" fill="#FF6A58" />
        <Path d="M218 143l-7 9h5l-1 6 7-9h-5l1-6Z" fill="#1A1410" />
      </G>
      <G>
        <Circle cx="128" cy="192" r="13" fill="#F2A541" opacity={0.78} />
        <Path
          d="M123 192h10M123 188h10M123 196h6"
          stroke="#1A1410"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </G>

      <Circle cx="150" cy="126" r="26" fill="rgba(242,165,65,0.12)" />
      <Circle
        cx="150"
        cy="126"
        r="8"
        fill="#FDF8F1"
        stroke="#0D0B0A"
        strokeWidth="3"
      />
    </Svg>
  );
}

export function EmptyGlassGraphic({ theme }: { theme: ThemeTokens }) {
  return (
    <Svg width={200} height={176} viewBox="0 0 200 176" fill="none">
      <Circle cx="100" cy="88" r="80" stroke={theme.ringOuter} strokeWidth="1.5" />
      <Circle cx="100" cy="88" r="54" stroke={theme.ringMid} strokeWidth="1.5" />
      <Circle
        cx="100"
        cy="88"
        r="80"
        stroke={theme.ringInner}
        strokeWidth="1.5"
        strokeDasharray="3 10"
      />
      <Path
        d="M83 62h34l-3.5 32a13.5 13.5 0 0 1-27 0L83 62Z"
        stroke={theme.textFaint}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <Path
        d="M100 108v13M91 121h18"
        stroke={theme.textFaint}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Circle
        cx="100"
        cy="88"
        r="6"
        fill={theme.textPrimary}
        stroke={theme.bg}
        strokeWidth="2.5"
      />
    </Svg>
  );
}
