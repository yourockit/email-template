import gulp from "gulp";
import browserSync from "browser-sync";
import htmlmin from "gulp-htmlmin";
import mjml from "gulp-mjml";
import pug from "gulp-pug";
import rename from "gulp-rename";
import { deleteSync } from "del";

// Configs
let inputPath = "./source/views/*.pug";
let inputPathWatch = "./source/views/**/**.pug";
let tempPath = "./temp";
let tempPathMJML = "./temp/*.mjml";
let tempPathIMG = "./source/img/*";
let outputPath = "./build";
let outputPathIMG = "./build/img";
let tempPathTrigger = "./source/views/_includes/*.pug";
let outputPathMJMLTrigger = "./temp/";
let outputPathTrigger = "./build/t/";

gulp.task("build", () => {
  return gulp
    .src(inputPath)
    .pipe(
      pug({
        pretty: true,
      })
    )
    .pipe(
      rename({
        extname: ".mjml",
      })
    )
    .pipe(gulp.dest(tempPath))
    .pipe(mjml())
    .pipe(gulp.dest(outputPath))
    .pipe(
      htmlmin({
        collapseWhitespace: true,
      })
    )
    .on("end", function () {
      browserSync.reload();
    });
});

gulp.task("mjml", () => {
  return gulp
    .src(tempPathMJML)
    .pipe(mjml())
    .pipe(gulp.dest(outputPath))
    .pipe(
      htmlmin({
        collapseWhitespace: true,
      })
    );
});

gulp.task("del", (done) => {
  deleteSync(["./build/img"]);
  done();
});

gulp.task("img", () => {
  return gulp.src(tempPathIMG).pipe(gulp.dest(outputPathIMG));
});

gulp.task("trigger", () => {
  return gulp
    .src(tempPathTrigger)
    .pipe(
      pug({
        pretty: true,
      })
    )
    .pipe(
      rename({
        extname: ".mjml",
      })
    )
    .pipe(gulp.dest(outputPathMJMLTrigger))
    .pipe(mjml())
    .pipe(gulp.dest(outputPathTrigger))
    .on("end", function () {
      browserSync.reload();
    });
});

gulp.task("browser-sync", (cb) => {
  browserSync(
    {
      server: {
        baseDir: outputPath,
      },
      port: 4000,
    },
    cb
  );
});

gulp.task("watch", () => {
  gulp.watch(inputPathWatch, gulp.series("build", "trigger"));
  gulp.watch(tempPathIMG, gulp.series("img"));
});

gulp.task("default", gulp.series("build", "del", "img", "trigger", "browser-sync", "watch"));
