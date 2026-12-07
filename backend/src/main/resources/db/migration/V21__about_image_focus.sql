-- Which part of the "Om oss" photo stays in view when it is cropped to fit, separately for phones and desktop.
-- Percentages 0-100 (x: 0 = left edge, 100 = right edge; y: 0 = top, 100 = bottom), the same meaning as CSS object-position.
-- Defaults match what the website did before this was editable.
ALTER TABLE about_content
    ADD COLUMN focus_desktop_x INTEGER NOT NULL DEFAULT 50 CHECK (focus_desktop_x BETWEEN 0 AND 100),
    ADD COLUMN focus_desktop_y INTEGER NOT NULL DEFAULT 20 CHECK (focus_desktop_y BETWEEN 0 AND 100),
    ADD COLUMN focus_mobile_x  INTEGER NOT NULL DEFAULT 50 CHECK (focus_mobile_x BETWEEN 0 AND 100),
    ADD COLUMN focus_mobile_y  INTEGER NOT NULL DEFAULT 35 CHECK (focus_mobile_y BETWEEN 0 AND 100);
