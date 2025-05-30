/**
 *	jQuery File Tree Node.js Connector
 *	Version 1.0
 *	wangpeng_hit@live.cn
 *	21 May 2014
 */
import { ConfigService } from 'src/config.service';
import { readdirSync, statSync } from 'fs';
import path from 'path'

const data_dir = ConfigService.get_DATA_DIR();

var _getDirList = function (request, response) {
  var dir = request.body.dir;
  var r = '<ul class="jqueryFileTree" style="display: none;">';
  try {
    r = '<ul class="jqueryFileTree" style="display: none;">';
    var dirDecoded = decodeURIComponent(dir);

    dirDecoded = path.join(data_dir, dirDecoded);

    var files = readdirSync(dirDecoded);
    files.forEach(function (f) {
      try {
        var ff = dirDecoded + decodeURIComponent(f);
        var ffEncoded = dir + encodeURIComponent(f);
        var stats = statSync(ff);
        if (stats.isDirectory()) {
          r += '<li class="directory collapsed"><a href="#" rel="' + ffEncoded + '/">' + f + '</a></li>';
        } else {
          var e = f.split('.')[1];
          r += '<li class="file ext_' + e + '"><a href="#" rel=' + ffEncoded + '>' + f + '</a></li>';
        }
      } catch (e) {
        console.log(e);
      }
    });
    r += '</ul>';
  } catch (e) {
    console.log(e);
    r += 'Could not load directory: ' + dirDecoded;
    r += '</ul>';
  }
  response.send(r);
};

export const getDirList = _getDirList;
